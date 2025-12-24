// Test new email configuration
require('dotenv').config()
const { Resend } = require('resend')

async function testNewEmailConfig() {
    console.log('🧪 Testing new email configuration...')
    console.log('📧 FROM_EMAIL:', process.env.FROM_EMAIL)

    const resend = new Resend(process.env.RESEND_API_KEY)

    try {
        // Test with new FROM_EMAIL
        const result = await resend.emails.send({
            from: process.env.FROM_EMAIL,
            to: 'kusuma9325@gmail.com',
            subject: 'Test Email from info@apnisec.com',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 40px; text-align: center; color: white;">
                        <h1 style="margin: 0; font-size: 28px;">ApniSec Email Test</h1>
                        <p style="margin: 10px 0 0 0; color: #cbd5e1;">Testing info@apnisec.com sender</p>
                    </div>
                    
                    <div style="padding: 40px; background: white;">
                        <h2 style="color: #1e293b; margin-top: 0;">Email Configuration Test</h2>
                        
                        <p>This email is testing the new sender address: <strong>info@apnisec.com</strong></p>
                        
                        <div style="background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <p><strong>Configuration Details:</strong></p>
                            <ul>
                                <li>From: ${process.env.FROM_EMAIL}</li>
                                <li>Service: Resend</li>
                                <li>Time: ${new Date().toLocaleString()}</li>
                            </ul>
                        </div>
                        
                        <p>If you receive this email, the new configuration is working!</p>
                        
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

        if (error.message.includes('domain')) {
            console.log('\n🌐 Domain Issue:')
            console.log('- The domain apnisec.com needs to be verified in Resend')
            console.log('- For testing, we may need to use onboarding@resend.dev')
            console.log('- Or verify the apnisec.com domain in your Resend dashboard')
        }
    }
}

testNewEmailConfig()