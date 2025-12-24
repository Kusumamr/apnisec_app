import { Resend } from 'resend'
import { IssueType } from '../types'

export class EmailService {
    private resend: Resend
    private fromEmail: string

    constructor() {
        this.resend = new Resend(process.env.RESEND_API_KEY)
        this.fromEmail = process.env.FROM_EMAIL || 'noreply@apnisec.com'
    }

    public async sendWelcomeEmail(to: string, name: string): Promise<void> {
        const html = this.getWelcomeEmailTemplate(name)

        await this.resend.emails.send({
            from: this.fromEmail,
            to,
            subject: 'Welcome to ApniSec - Your Cybersecurity Partner',
            html
        })
    }

    public async sendIssueCreatedEmail(
        to: string,
        name: string,
        issueType: IssueType,
        title: string,
        description: string
    ): Promise<void> {
        const html = this.getIssueCreatedEmailTemplate(name, issueType, title, description)

        await this.resend.emails.send({
            from: this.fromEmail,
            to,
            subject: `New Issue Created: ${title}`,
            html
        })
    }

    public async sendProfileUpdateEmail(to: string, name: string): Promise<void> {
        const html = this.getProfileUpdateEmailTemplate(name)

        await this.resend.emails.send({
            from: this.fromEmail,
            to,
            subject: 'Profile Updated Successfully',
            html
        })
    }

    private getWelcomeEmailTemplate(name: string): string {
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to ApniSec</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to ApniSec</h1>
            <p style="color: #f0f0f0; margin: 10px 0 0 0; font-size: 16px;">Your Cybersecurity Partner</p>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            
            <p>Thank you for joining ApniSec! We're excited to have you as part of our cybersecurity community.</p>
            
            <p>With your new account, you can:</p>
            <ul style="padding-left: 20px;">
              <li>Create and manage security issues</li>
              <li>Track Cloud Security assessments</li>
              <li>Request Reteam Assessments</li>
              <li>Schedule VAPT (Vulnerability Assessment and Penetration Testing)</li>
              <li>Access your personalized dashboard</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/dashboard" 
                 style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                Access Your Dashboard
              </a>
            </div>
            
            <p>If you have any questions or need assistance, don't hesitate to reach out to our support team.</p>
            
            <p>Best regards,<br>The ApniSec Team</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>© 2024 ApniSec. All rights reserved.</p>
          </div>
        </body>
      </html>
    `
    }

    private getIssueCreatedEmailTemplate(
        name: string,
        issueType: IssueType,
        title: string,
        description: string
    ): string {
        const typeDisplayName = this.getIssueTypeDisplayName(issueType)

        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Issue Created</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Issue Created Successfully</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            
            <p>Your new issue has been created successfully. Here are the details:</p>
            
            <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="margin-top: 0; color: #667eea;">Issue Details</h3>
              <p><strong>Type:</strong> ${typeDisplayName}</p>
              <p><strong>Title:</strong> ${title}</p>
              <p><strong>Description:</strong></p>
              <p style="background: #f5f5f5; padding: 15px; border-radius: 3px; margin: 10px 0;">${description}</p>
            </div>
            
            <p>Our team will review your issue and get back to you soon. You can track the progress of your issue in your dashboard.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/dashboard" 
                 style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                View Dashboard
              </a>
            </div>
            
            <p>Best regards,<br>The ApniSec Team</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>© 2024 ApniSec. All rights reserved.</p>
          </div>
        </body>
      </html>
    `
    }

    private getProfileUpdateEmailTemplate(name: string): string {
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Profile Updated</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Profile Updated</h1>
          </div>
          
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            
            <p>Your profile has been updated successfully.</p>
            
            <p>If you didn't make this change, please contact our support team immediately.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/profile" 
                 style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                View Profile
              </a>
            </div>
            
            <p>Best regards,<br>The ApniSec Team</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>© 2024 ApniSec. All rights reserved.</p>
          </div>
        </body>
      </html>
    `
    }

    private getIssueTypeDisplayName(type: IssueType): string {
        switch (type) {
            case IssueType.CLOUD_SECURITY:
                return 'Cloud Security'
            case IssueType.RETEAM_ASSESSMENT:
                return 'Reteam Assessment'
            case IssueType.VAPT:
                return 'VAPT (Vulnerability Assessment and Penetration Testing)'
            default:
                return type
        }
    }
}