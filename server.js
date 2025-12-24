// Standalone Express server to bypass Turbopack issues
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { PrismaClient } = require('@prisma/client')
const { Resend } = require('resend')

const app = express()
const prisma = new PrismaClient()
const resend = new Resend(process.env.RESEND_API_KEY)
const PORT = 3001

// Middleware
app.use(cors())
app.use(express.json())

// Trust proxy to get real IP addresses
app.set('trust proxy', true)

// Debug middleware to log all requests
app.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.path}`)
    next()
})

// Rate Limiter Class
class RateLimiter {
    constructor() {
        this.store = new Map()
        this.defaultLimit = 100
        this.defaultWindow = 15 * 60 * 1000 // 15 minutes
    }

    static getInstance() {
        if (!RateLimiter.instance) {
            RateLimiter.instance = new RateLimiter()
        }
        return RateLimiter.instance
    }

    async checkRateLimit(identifier, limit = this.defaultLimit, windowMs = this.defaultWindow) {
        const now = Date.now()
        const key = `${identifier}:${Math.floor(now / windowMs)}`

        let rateLimitInfo = this.store.get(key)

        if (!rateLimitInfo) {
            rateLimitInfo = {
                count: 0,
                resetTime: now + windowMs
            }
        }

        // Clean up expired entries
        this.cleanup()

        if (rateLimitInfo.count >= limit) {
            return {
                allowed: false,
                remaining: 0,
                resetTime: rateLimitInfo.resetTime
            }
        }

        rateLimitInfo.count++
        this.store.set(key, rateLimitInfo)

        return {
            allowed: true,
            remaining: limit - rateLimitInfo.count,
            resetTime: rateLimitInfo.resetTime
        }
    }

    async enforceRateLimit(identifier, limit = this.defaultLimit, windowMs = this.defaultWindow) {
        const result = await this.checkRateLimit(identifier, limit, windowMs)

        if (!result.allowed) {
            const error = new Error(`Rate limit exceeded. Try again after ${new Date(result.resetTime).toISOString()}`)
            error.statusCode = 429
            error.resetTime = result.resetTime
            error.remaining = result.remaining
            throw error
        }

        return {
            remaining: result.remaining,
            resetTime: result.resetTime
        }
    }

    cleanup() {
        const now = Date.now()
        for (const [key, info] of this.store.entries()) {
            if (now > info.resetTime) {
                this.store.delete(key)
            }
        }
    }

    getRateLimitHeaders(remaining, resetTime, limit = this.defaultLimit) {
        return {
            'X-RateLimit-Limit': limit.toString(),
            'X-RateLimit-Remaining': remaining.toString(),
            'X-RateLimit-Reset': Math.ceil(resetTime / 1000).toString()
        }
    }
}

// Initialize rate limiter
const rateLimiter = RateLimiter.getInstance()

// Rate limiting middleware
const applyRateLimit = (limit = 100, windowMs = 15 * 60 * 1000) => {
    return async (req, res, next) => {
        try {
            // Use IP address or user ID as identifier
            const identifier = req.user?.id || req.ip || req.connection.remoteAddress || 'unknown'

            console.log(`🔒 Rate limit check for ${req.method} ${req.path} - Identifier: ${identifier}, Limit: ${limit}`)

            const result = await rateLimiter.enforceRateLimit(identifier, limit, windowMs)

            console.log(`✅ Rate limit passed - Remaining: ${result.remaining}`)

            // Add rate limit headers
            const headers = rateLimiter.getRateLimitHeaders(result.remaining, result.resetTime, limit)
            Object.keys(headers).forEach(key => {
                res.setHeader(key, headers[key])
            })

            next()
        } catch (error) {
            if (error.statusCode === 429) {
                console.log(`❌ Rate limit exceeded for identifier: ${req.user?.id || req.ip || req.connection.remoteAddress || 'unknown'}`)

                // Add rate limit headers even for rate limit errors
                const headers = rateLimiter.getRateLimitHeaders(0, error.resetTime, limit)
                Object.keys(headers).forEach(key => {
                    res.setHeader(key, headers[key])
                })

                return res.status(429).json({
                    success: false,
                    error: 'Rate limit exceeded',
                    message: error.message,
                    retryAfter: Math.ceil((error.resetTime - Date.now()) / 1000)
                })
            }
            next(error)
        }
    }
}

// Email Service Class
class EmailService {
    constructor() {
        this.fromEmail = process.env.FROM_EMAIL || 'noreply@apnisec.com'
        console.log(`📧 EmailService initialized with FROM_EMAIL: ${this.fromEmail}`)
    }

    async sendWelcomeEmail(to, name) {
        const html = this.getWelcomeEmailTemplate(name)

        try {
            await resend.emails.send({
                from: this.fromEmail,
                to,
                subject: 'Welcome to ApniSec - Your Cybersecurity Partner',
                html
            })
            console.log(`✅ Welcome email sent to ${to}`)
        } catch (error) {
            console.error('❌ Failed to send welcome email:', error)
        }
    }

    async sendIssueCreatedEmail(to, name, issueType, title, description) {
        const html = this.getIssueCreatedEmailTemplate(name, issueType, title, description)

        try {
            await resend.emails.send({
                from: this.fromEmail,
                to,
                subject: `New Security Issue Created: ${title}`,
                html
            })
            console.log(`✅ Issue creation email sent to ${to}`)
        } catch (error) {
            console.error('❌ Failed to send issue creation email:', error)
        }
    }

    async sendProfileUpdateEmail(to, name) {
        const html = this.getProfileUpdateEmailTemplate(name)

        try {
            await resend.emails.send({
                from: this.fromEmail,
                to,
                subject: 'Profile Updated Successfully - ApniSec',
                html
            })
            console.log(`✅ Profile update email sent to ${to}`)
        } catch (error) {
            console.error('❌ Failed to send profile update email:', error)
        }
    }

    async sendPasswordResetEmail(to, name, resetToken) {
        const html = this.getPasswordResetEmailTemplate(name, resetToken)

        try {
            await resend.emails.send({
                from: this.fromEmail,
                to,
                subject: 'Password Reset Request - ApniSec',
                html
            })
            console.log(`✅ Password reset email sent to ${to}`)
        } catch (error) {
            console.error('❌ Failed to send password reset email:', error)
        }
    }

    async sendIssueUpdatedEmail(to, name, issueType, title, description, oldStatus, newStatus, priority) {
        const html = this.getIssueUpdatedEmailTemplate(name, issueType, title, description, oldStatus, newStatus, priority)

        try {
            await resend.emails.send({
                from: this.fromEmail,
                to,
                subject: `Issue Updated: ${title}`,
                html
            })
            console.log(`✅ Issue update email sent to ${to}`)
        } catch (error) {
            console.error('❌ Failed to send issue update email:', error)
        }
    }

    getWelcomeEmailTemplate(name) {
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to ApniSec</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8fafc; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 40px 30px; text-align: center; }
            .header h1 { color: white; margin: 0; font-size: 28px; font-weight: 600; }
            .header p { color: #cbd5e1; margin: 10px 0 0 0; font-size: 16px; }
            .content { padding: 40px 30px; }
            .content h2 { color: #1e293b; margin-top: 0; font-size: 24px; }
            .features { background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .features ul { margin: 0; padding-left: 20px; }
            .features li { margin: 8px 0; color: #475569; }
            .cta { text-align: center; margin: 30px 0; }
            .cta a { background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block; }
            .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to ApniSec</h1>
              <p>Your Cybersecurity Partner</p>
              <p style="font-size: 12px; margin-top: 10px; opacity: 0.8;">Email sent on behalf of info@apnisec.com</p>
            </div>
            
            <div class="content">
              <h2>Hello ${name}!</h2>
              
              <p>Thank you for joining ApniSec! We're excited to have you as part of our cybersecurity community.</p>
              
              <p>With your new account, you can:</p>
              <div class="features">
                <ul>
                  <li>Create and manage security issues</li>
                  <li>Track Cloud Security assessments</li>
                  <li>Request Reteam Assessments</li>
                  <li>Schedule VAPT (Vulnerability Assessment and Penetration Testing)</li>
                  <li>Access your personalized dashboard</li>
                </ul>
              </div>
              
              <div class="cta">
                <a href="http://localhost:3002/dashboard">Access Your Dashboard</a>
              </div>
              
              <p>If you have any questions or need assistance, don't hesitate to reach out to our support team.</p>
              
              <p>Best regards,<br>The ApniSec Team</p>
            </div>
            
            <div class="footer">
              <p>© 2024 ApniSec. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `
    }

    getIssueCreatedEmailTemplate(name, issueType, title, description) {
        const typeDisplayName = this.getIssueTypeDisplayName(issueType)

        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Security Issue Created</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8fafc; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 40px 30px; text-align: center; }
            .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 600; }
            .content { padding: 40px 30px; }
            .content h2 { color: #1e293b; margin-top: 0; font-size: 24px; }
            .issue-details { background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
            .issue-details h3 { margin-top: 0; color: #3b82f6; font-size: 18px; }
            .issue-details p { margin: 10px 0; }
            .issue-details .label { font-weight: 600; color: #475569; }
            .description-box { background: #f8fafc; padding: 15px; border-radius: 4px; margin: 10px 0; font-family: monospace; }
            .cta { text-align: center; margin: 30px 0; }
            .cta a { background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block; }
            .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Security Issue Created</h1>
            </div>
            
            <div class="content">
              <h2>Hello ${name}!</h2>
              
              <p>Your new security issue has been created successfully. Here are the details:</p>
              
              <div class="issue-details">
                <h3>Issue Details</h3>
                <p><span class="label">Type:</span> ${typeDisplayName}</p>
                <p><span class="label">Title:</span> ${title}</p>
                <p><span class="label">Description:</span></p>
                <div class="description-box">${description}</div>
              </div>
              
              <p>Our security team will review your issue and get back to you soon. You can track the progress of your issue in your dashboard.</p>
              
              <div class="cta">
                <a href="http://localhost:3002/dashboard">View Dashboard</a>
              </div>
              
              <p>Best regards,<br>The ApniSec Security Team</p>
            </div>
            
            <div class="footer">
              <p>© 2024 ApniSec. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `
    }

    getProfileUpdateEmailTemplate(name) {
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Profile Updated</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8fafc; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 40px 30px; text-align: center; }
            .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 600; }
            .content { padding: 40px 30px; }
            .content h2 { color: #1e293b; margin-top: 0; font-size: 24px; }
            .security-notice { background: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #f59e0b; }
            .cta { text-align: center; margin: 30px 0; }
            .cta a { background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block; }
            .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Profile Updated</h1>
            </div>
            
            <div class="content">
              <h2>Hello ${name}!</h2>
              
              <p>Your profile has been updated successfully.</p>
              
              <div class="security-notice">
                <p><strong>Security Notice:</strong> If you didn't make this change, please contact our support team immediately at support@apnisec.com</p>
              </div>
              
              <div class="cta">
                <a href="http://localhost:3002/profile">View Profile</a>
              </div>
              
              <p>Best regards,<br>The ApniSec Team</p>
            </div>
            
            <div class="footer">
              <p>© 2024 ApniSec. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `
    }

    getPasswordResetEmailTemplate(name, resetToken) {
        const resetUrl = `http://localhost:3002/reset-password?token=${resetToken}`

        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset Request</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8fafc; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); padding: 40px 30px; text-align: center; }
            .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 600; }
            .content { padding: 40px 30px; }
            .content h2 { color: #1e293b; margin-top: 0; font-size: 24px; }
            .security-notice { background: #fef2f2; padding: 20px; border-radius: 6px; margin: 20px 0; border-left: 4px solid #dc2626; }
            .cta { text-align: center; margin: 30px 0; }
            .cta a { background: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block; }
            .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            
            <div class="content">
              <h2>Hello ${name}!</h2>
              
              <p>We received a request to reset your password for your ApniSec account.</p>
              
              <div class="cta">
                <a href="${resetUrl}">Reset Your Password</a>
              </div>
              
              <div class="security-notice">
                <p><strong>Security Notice:</strong></p>
                <ul>
                  <li>This link will expire in 1 hour for security reasons</li>
                  <li>If you didn't request this reset, please ignore this email</li>
                  <li>Never share this link with anyone</li>
                </ul>
              </div>
              
              <p>If the button doesn't work, copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #6b7280; font-size: 14px;">${resetUrl}</p>
              
              <p>Best regards,<br>The ApniSec Security Team</p>
            </div>
            
            <div class="footer">
              <p>© 2024 ApniSec. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `
    }

    getIssueUpdatedEmailTemplate(name, issueType, title, description, oldStatus, newStatus, priority) {
        const typeDisplayName = this.getIssueTypeDisplayName(issueType)
        const statusColor = this.getStatusColor(newStatus)
        const priorityColor = this.getPriorityColor(priority)

        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Issue Updated</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f8fafc; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 40px 30px; text-align: center; }
            .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 600; }
            .content { padding: 40px 30px; }
            .content h2 { color: #1e293b; margin-top: 0; font-size: 24px; }
            .issue-details { background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
            .issue-details h3 { margin-top: 0; color: #3b82f6; font-size: 18px; }
            .issue-details p { margin: 10px 0; }
            .issue-details .label { font-weight: 600; color: #475569; }
            .status-change { background: #f0f9ff; padding: 15px; border-radius: 6px; margin: 15px 0; border-left: 4px solid #0ea5e9; }
            .status-badge { display: inline-block; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
            .priority-badge { display: inline-block; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
            .description-box { background: #f8fafc; padding: 15px; border-radius: 4px; margin: 10px 0; font-family: monospace; }
            .cta { text-align: center; margin: 30px 0; }
            .cta a { background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block; }
            .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Issue Updated</h1>
            </div>
            
            <div class="content">
              <h2>Hello ${name}!</h2>
              
              <p>Your security issue has been updated successfully. Here are the current details:</p>
              
              <div class="issue-details">
                <h3>Issue Details</h3>
                <p><span class="label">Type:</span> ${typeDisplayName}</p>
                <p><span class="label">Title:</span> ${title}</p>
                <p><span class="label">Priority:</span> <span class="priority-badge" style="background-color: ${priorityColor}; color: white;">${priority}</span></p>
                <p><span class="label">Description:</span></p>
                <div class="description-box">${description}</div>
              </div>
              
              ${oldStatus !== newStatus ? `
              <div class="status-change">
                <p><strong>Status Updated:</strong></p>
                <p>Changed from <span class="status-badge" style="background-color: #6b7280; color: white;">${oldStatus}</span> to <span class="status-badge" style="background-color: ${statusColor}; color: white;">${newStatus}</span></p>
              </div>
              ` : ''}
              
              <p>You can view and manage all your issues in your dashboard.</p>
              
              <div class="cta">
                <a href="http://localhost:3000/dashboard">View Dashboard</a>
              </div>
              
              <p>Best regards,<br>The ApniSec Security Team</p>
            </div>
            
            <div class="footer">
              <p>© 2024 ApniSec. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `
    }

    getStatusColor(status) {
        switch (status) {
            case 'OPEN':
                return '#ef4444'
            case 'IN_PROGRESS':
                return '#f59e0b'
            case 'RESOLVED':
                return '#10b981'
            case 'CLOSED':
                return '#6b7280'
            default:
                return '#6b7280'
        }
    }

    getPriorityColor(priority) {
        switch (priority) {
            case 'LOW':
                return '#10b981'
            case 'MEDIUM':
                return '#f59e0b'
            case 'HIGH':
                return '#ef4444'
            case 'CRITICAL':
                return '#dc2626'
            default:
                return '#6b7280'
        }
    }

    getIssueTypeDisplayName(type) {
        switch (type) {
            case 'CLOUD_SECURITY':
                return 'Cloud Security Assessment'
            case 'RETEAM_ASSESSMENT':
                return 'Red Team Assessment'
            case 'VAPT':
                return 'VAPT (Vulnerability Assessment and Penetration Testing)'
            default:
                return type
        }
    }
}

const emailService = new EmailService()

// JWT Utils
const generateAccessToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length', {
        expiresIn: '1h',
        issuer: 'apnisec-app'
    })
}

const generateRefreshToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-key-32-characters-minimum-length', {
        expiresIn: '7d',
        issuer: 'apnisec-app'
    })
}

// Register endpoint
app.post('/api/auth/register', applyRateLimit(20, 15 * 60 * 1000), async (req, res) => {
    try {
        console.log('Registration request received:', req.body)

        const { name, email, password } = req.body

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Name, email, and password are required'
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                error: 'Password must be at least 8 characters'
            })
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        })

        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: 'User with this email already exists'
            })
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12)

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                updatedAt: true
            }
        })

        // Generate tokens
        const payload = { userId: user.id, email: user.email }
        const accessToken = generateAccessToken(payload)
        const refreshToken = generateRefreshToken(payload)

        // Send welcome email
        try {
            await emailService.sendWelcomeEmail(user.email, user.name)
            console.log('✅ Welcome email sent successfully to:', user.email)
        } catch (emailError) {
            console.error('❌ Failed to send welcome email:', emailError)
            // Don't fail registration if email fails
        }

        console.log('User created successfully:', user)

        res.status(201).json({
            success: true,
            data: {
                user,
                accessToken,
                refreshToken
            },
            message: 'User registered successfully'
        })

    } catch (error) {
        console.error('Registration error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Login endpoint
app.post('/api/auth/login', applyRateLimit(20, 15 * 60 * 1000), async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email and password are required'
            })
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { email }
        })

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid email or password'
            })
        }

        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password)
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                error: 'Invalid email or password'
            })
        }

        // Generate tokens
        const payload = { userId: user.id, email: user.email }
        const accessToken = generateAccessToken(payload)
        const refreshToken = generateRefreshToken(payload)

        const { password: _, ...userWithoutPassword } = user

        res.json({
            success: true,
            data: {
                user: userWithoutPassword,
                accessToken,
                refreshToken
            },
            message: 'Login successful'
        })

    } catch (error) {
        console.error('Login error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Get current user endpoint
app.get('/api/auth/me', applyRateLimit(), async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                updatedAt: true
            }
        })

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'User not found'
            })
        }

        res.json({
            success: true,
            data: { user },
            message: 'User retrieved successfully'
        })

    } catch (error) {
        console.error('Auth me error:', error)
        res.status(401).json({
            success: false,
            error: 'Invalid or expired token'
        })
    }
})

// Issues endpoints
app.get('/api/issues', applyRateLimit(), async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        const issues = await prisma.issue.findMany({
            where: { userId: decoded.userId },
            orderBy: { createdAt: 'desc' }
        })

        res.json({
            success: true,
            data: {
                issues,
                total: issues.length,
                page: 1,
                totalPages: 1
            },
            message: 'Issues retrieved successfully'
        })

    } catch (error) {
        console.error('Get issues error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

app.post('/api/issues', applyRateLimit(), async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        const { type, title, description, priority } = req.body

        if (!type || !title || !description) {
            return res.status(400).json({
                success: false,
                error: 'Type, title, and description are required'
            })
        }

        const issue = await prisma.issue.create({
            data: {
                type,
                title,
                description,
                priority: priority || 'MEDIUM',
                userId: decoded.userId
            }
        })

        // Get user details for email
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { name: true, email: true }
        })

        // Send issue creation email
        if (user) {
            try {
                await emailService.sendIssueCreatedEmail(user.email, user.name, type, title, description)
                console.log('✅ Issue creation email sent successfully to:', user.email)
            } catch (emailError) {
                console.error('❌ Failed to send issue creation email:', emailError)
                // Don't fail issue creation if email fails
            }
        }

        res.status(201).json({
            success: true,
            data: { issue },
            message: 'Issue created successfully'
        })

    } catch (error) {
        console.error('Create issue error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Test DELETE endpoint
app.delete('/api/test-delete', applyRateLimit(200, 15 * 60 * 1000), (req, res) => {
    console.log('🧪 Test DELETE endpoint called')
    res.json({ success: true, message: 'DELETE test successful' })
})

// Delete issue endpoint
app.delete('/api/issues/:id', applyRateLimit(), async (req, res) => {
    console.log('🗑️ DELETE request received for issue:', req.params.id)
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        const { id } = req.params

        if (!id) {
            return res.status(400).json({
                success: false,
                error: 'Issue ID is required'
            })
        }

        // Check if issue exists and belongs to user
        const existingIssue = await prisma.issue.findUnique({
            where: { id }
        })

        if (!existingIssue) {
            return res.status(404).json({
                success: false,
                error: 'Issue not found'
            })
        }

        if (existingIssue.userId !== decoded.userId) {
            return res.status(403).json({
                success: false,
                error: 'You can only delete your own issues'
            })
        }

        // Delete the issue
        await prisma.issue.delete({
            where: { id }
        })

        res.json({
            success: true,
            message: 'Issue deleted successfully'
        })

    } catch (error) {
        console.error('Delete issue error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Update issue endpoint
app.put('/api/issues/:id', applyRateLimit(), async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        const { id } = req.params
        const { type, title, description, priority, status } = req.body

        if (!id) {
            return res.status(400).json({
                success: false,
                error: 'Issue ID is required'
            })
        }

        // Check if issue exists and belongs to user
        const existingIssue = await prisma.issue.findUnique({
            where: { id }
        })

        if (!existingIssue) {
            return res.status(404).json({
                success: false,
                error: 'Issue not found'
            })
        }

        if (existingIssue.userId !== decoded.userId) {
            return res.status(403).json({
                success: false,
                error: 'You can only update your own issues'
            })
        }

        // Update the issue
        const updatedIssue = await prisma.issue.update({
            where: { id },
            data: {
                ...(type && { type }),
                ...(title && { title }),
                ...(description && { description }),
                ...(priority && { priority }),
                ...(status && { status })
            }
        })

        // Get user details for email
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { name: true, email: true }
        })

        // Send issue update email
        if (user) {
            try {
                await emailService.sendIssueUpdatedEmail(
                    user.email,
                    user.name,
                    updatedIssue.type,
                    updatedIssue.title,
                    updatedIssue.description,
                    existingIssue.status,
                    updatedIssue.status,
                    updatedIssue.priority
                )
                console.log('✅ Issue update email sent successfully to:', user.email)
            } catch (emailError) {
                console.error('❌ Failed to send issue update email:', emailError)
                // Don't fail issue update if email fails
            }
        }

        res.json({
            success: true,
            data: { issue: updatedIssue },
            message: 'Issue updated successfully'
        })

    } catch (error) {
        console.error('Update issue error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Get single issue endpoint
app.get('/api/issues/:id', applyRateLimit(), async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        const { id } = req.params

        if (!id) {
            return res.status(400).json({
                success: false,
                error: 'Issue ID is required'
            })
        }

        const issue = await prisma.issue.findUnique({
            where: { id }
        })

        if (!issue) {
            return res.status(404).json({
                success: false,
                error: 'Issue not found'
            })
        }

        if (issue.userId !== decoded.userId) {
            return res.status(403).json({
                success: false,
                error: 'You can only view your own issues'
            })
        }

        res.json({
            success: true,
            data: { issue },
            message: 'Issue retrieved successfully'
        })

    } catch (error) {
        console.error('Get issue error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Password reset request endpoint
app.post('/api/auth/forgot-password', applyRateLimit(10, 15 * 60 * 1000), async (req, res) => {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email is required'
            })
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { email }
        })

        if (!user) {
            // Don't reveal if user exists or not for security
            return res.json({
                success: true,
                message: 'If an account with that email exists, a password reset link has been sent'
            })
        }

        // Generate reset token (expires in 1 hour)
        const resetToken = jwt.sign(
            { userId: user.id, email: user.email, type: 'password-reset' },
            process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length',
            { expiresIn: '1h' }
        )

        // Send password reset email
        await emailService.sendPasswordResetEmail(user.email, user.name, resetToken)

        res.json({
            success: true,
            message: 'If an account with that email exists, a password reset link has been sent'
        })

    } catch (error) {
        console.error('Forgot password error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Password reset endpoint
app.post('/api/auth/reset-password', applyRateLimit(10, 15 * 60 * 1000), async (req, res) => {
    try {
        const { token, newPassword } = req.body

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                error: 'Token and new password are required'
            })
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                error: 'Password must be at least 8 characters'
            })
        }

        // Verify reset token
        let decoded
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

            if (decoded.type !== 'password-reset') {
                throw new Error('Invalid token type')
            }
        } catch (error) {
            return res.status(400).json({
                success: false,
                error: 'Invalid or expired reset token'
            })
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12)

        // Update user password
        await prisma.user.update({
            where: { id: decoded.userId },
            data: { password: hashedPassword }
        })

        res.json({
            success: true,
            message: 'Password reset successfully'
        })

    } catch (error) {
        console.error('Reset password error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Profile update endpoint
app.put('/api/users/profile', applyRateLimit(), async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        const { name, email } = req.body

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                error: 'Name and email are required'
            })
        }

        // Check if email is already taken by another user
        if (email !== decoded.email) {
            const existingUser = await prisma.user.findUnique({
                where: { email }
            })

            if (existingUser && existingUser.id !== decoded.userId) {
                return res.status(400).json({
                    success: false,
                    error: 'Email is already taken by another user'
                })
            }
        }

        // Update user profile
        const updatedUser = await prisma.user.update({
            where: { id: decoded.userId },
            data: { name, email },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                updatedAt: true
            }
        })

        // Send profile update email
        try {
            await emailService.sendProfileUpdateEmail(updatedUser.email, updatedUser.name)
            console.log('✅ Profile update email sent successfully to:', updatedUser.email)
        } catch (emailError) {
            console.error('❌ Failed to send profile update email:', emailError)
            // Don't fail profile update if email fails
        }

        res.json({
            success: true,
            data: { user: updatedUser },
            message: 'Profile updated successfully'
        })

    } catch (error) {
        console.error('Profile update error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Get user profile endpoint
app.get('/api/users/profile', applyRateLimit(), async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                updatedAt: true
            }
        })

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            })
        }

        res.json({
            success: true,
            data: { user },
            message: 'Profile retrieved successfully'
        })

    } catch (error) {
        console.error('Get profile error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Get user statistics endpoint
app.get('/api/users/stats', applyRateLimit(), async (req, res) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                error: 'Missing or invalid authorization header'
            })
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-jwt-secret-key-32-characters-minimum-length')

        // Get user statistics
        const totalIssues = await prisma.issue.count({
            where: { userId: decoded.userId }
        })

        const resolvedIssues = await prisma.issue.count({
            where: {
                userId: decoded.userId,
                status: 'RESOLVED'
            }
        })

        const activeIssues = await prisma.issue.count({
            where: {
                userId: decoded.userId,
                status: { in: ['OPEN', 'IN_PROGRESS'] }
            }
        })

        // Get issues by type
        const issuesByType = await prisma.issue.groupBy({
            by: ['type'],
            where: { userId: decoded.userId },
            _count: {
                id: true
            }
        })

        const stats = {
            totalIssues,
            resolvedIssues,
            activeIssues,
            pendingIssues: totalIssues - resolvedIssues,
            issuesByType: issuesByType.reduce((acc, item) => {
                acc[item.type] = item._count.id
                return acc
            }, {})
        }

        res.json({
            success: true,
            data: { stats },
            message: 'User statistics retrieved successfully'
        })

    } catch (error) {
        console.error('Get user stats error:', error)
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        })
    }
})

// Debug email endpoint
app.post('/api/debug/email', applyRateLimit(200, 15 * 60 * 1000), async (req, res) => {
    try {
        console.log('🧪 Debug email endpoint called')

        const result = await resend.emails.send({
            from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
            to: 'kusuma9325@gmail.com',
            subject: 'Debug Email Test',
            html: '<h1>Debug Email</h1><p>This is a debug email to test the integration.</p>'
        })

        console.log('✅ Debug email sent successfully:', result)

        res.json({
            success: true,
            message: 'Debug email sent',
            result: result
        })

    } catch (error) {
        console.error('❌ Debug email failed:', error)
        res.status(500).json({
            success: false,
            error: error.message
        })
    }
})

// Start server
app.listen(PORT, () => {
    console.log(`🚀 API Server running on http://localhost:${PORT}`)
    console.log('🔧 DEBUG: Server started with DELETE endpoints enabled')
    console.log('📡 Available endpoints:')
    console.log('  POST /api/auth/register')
    console.log('  POST /api/auth/login')
    console.log('  GET  /api/auth/me')
    console.log('  POST /api/auth/forgot-password')
    console.log('  POST /api/auth/reset-password')
    console.log('  GET  /api/users/profile')
    console.log('  PUT  /api/users/profile')
    console.log('  GET  /api/users/stats')
    console.log('  GET  /api/issues')
    console.log('  POST /api/issues')
    console.log('  GET  /api/issues/:id')
    console.log('  PUT  /api/issues/:id')
    console.log('  DELETE /api/issues/:id')
    console.log('📧 Email service configured with Resend')
})

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down server...')
    await prisma.$disconnect()
    process.exit(0)
})