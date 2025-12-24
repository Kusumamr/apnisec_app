// Simple email test
require('dotenv').config()
const { Resend } = require('resend')

async function testEmail() {
    console.log('🧪 Testing email with current configuration...')

    const resend = new Resend(process.env.RESEND_API_KEY)

    try {
        const result = await resend.emails.send({
            from: process.env.FROM_EMAIL,
            to: 'kusuma9325@gmail.com',
            subject: 'ApniSec Email Test - Registration Simulation',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 40px; text-align: center; color: white;">
                        <h1 style="margin: 0; font-size: 28px;">Welcome to ApniSec</h1>
                        <p style="margin: 10px 0 0 0; color: #cbd5e1;">Your Cybersecurity Partner</p>
                    </div>
                    
                    <div style="padding: 40px; background: white;">
                        <h2 style="color: #1e293b; margin-top: 0;">Hello Test User!</h2>
                        
                        <p>This is a test email to verify that the ApniSec email integration is working correctly.</p>
                        
                        <div style="background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <p><strong>Test Details:</strong></p>
                            <ul>
                                <li>Email service: Resend</li>
                                <li>From: ${process.env.FROM_EMAIL}</li>
                                <li>API Key: ${process.env.RESEND_API_KEY ? 'Configured' : 'Missing'}</li>
                                <li>Time: ${new Date().toLocaleString()}</li>
                            </ul>
                        </div>
                        
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="http://localhost:3002/dashboard" style="background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block;">
                                Visit Dashboard
                            </a>
                        </div>
                        
                        <p>If you received this email, the integration is working perfectly!</p>
                        
                        <p>Best regards,<br>The ApniSec Team</p>
                    </div>
                    
                    <div style="text-align: center; padding: 20px; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0;">
                        <p>© 2024 ApniSec. All rights reserved.</p>
                    </div>
                </div>
            `
        })

        console.log('✅ Email sent successfully!')
        console.log('📧 Email ID:', result.data?.id)
        console.log('📬 Check your inbox at: kusuma9325@gmail.com')

    } catch (error) {
        console.error('❌ Failed to send email:')
        console.error('Error:', error.message)
        console.error('Details:', error)
    }
}

testEmail()