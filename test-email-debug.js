// Debug email functionality step by step
require('dotenv').config()
const { Resend } = require('resend')

async function debugEmailSetup() {
    console.log('🔍 Debugging Email Setup\n')

    // Check environment variables
    console.log('📋 Environment Variables:')
    console.log(`   RESEND_API_KEY: ${process.env.RESEND_API_KEY ? '✅ Set' : '❌ Missing'}`)
    console.log(`   FROM_EMAIL: ${process.env.FROM_EMAIL || '❌ Missing'}`)

    if (!process.env.RESEND_API_KEY) {
        console.log('\n❌ RESEND_API_KEY is missing!')
        return
    }

    if (!process.env.FROM_EMAIL) {
        console.log('\n❌ FROM_EMAIL is missing!')
        return
    }

    // Initialize Resend
    console.log('\n🔧 Initializing Resend...')
    const resend = new Resend(process.env.RESEND_API_KEY)

    // Test API key validity
    console.log('\n🧪 Testing API Key...')
    try {
        // Try to send a simple email to your authorized address
        const result = await resend.emails.send({
            from: process.env.FROM_EMAIL,
            to: 'kusuma9325@gmail.com',
            subject: 'ApniSec Email Test - Debug',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2563eb;">🧪 ApniSec Email Debug Test</h2>
                    <p>This is a debug test email to verify email functionality.</p>
                    <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3>Test Details:</h3>
                        <ul>
                            <li><strong>From:</strong> ${process.env.FROM_EMAIL}</li>
                            <li><strong>To:</strong> kusuma9325@gmail.com</li>
                            <li><strong>Time:</strong> ${new Date().toISOString()}</li>
                            <li><strong>API Key:</strong> ${process.env.RESEND_API_KEY.substring(0, 10)}...</li>
                        </ul>
                    </div>
                    <p>If you receive this email, the basic email functionality is working!</p>
                    <p style="color: #6b7280; font-size: 14px;">
                        This email was sent from your ApniSec application for debugging purposes.
                    </p>
                </div>
            `
        })

        console.log('✅ Email sent successfully!')
        console.log(`   Email ID: ${result.data?.id || 'N/A'}`)
        console.log(`   From: ${process.env.FROM_EMAIL}`)
        console.log(`   To: kusuma9325@gmail.com`)
        console.log('\n📬 Check your email inbox (including spam folder)')

        return true

    } catch (error) {
        console.log('❌ Email sending failed!')
        console.log(`   Error: ${error.message}`)

        if (error.message.includes('API key')) {
            console.log('\n💡 Possible issues:')
            console.log('   • Invalid API key')
            console.log('   • API key expired')
            console.log('   • API key doesn\'t have email sending permissions')
        } else if (error.message.includes('domain')) {
            console.log('\n💡 Possible issues:')
            console.log('   • Domain not verified')
            console.log('   • FROM_EMAIL domain mismatch')
        }

        return false
    }
}

async function testServerEmailEndpoint() {
    console.log('\n\n🌐 Testing Server Email Endpoint...')

    const axios = require('axios')

    try {
        const response = await axios.post('http://localhost:3001/api/debug/email', {
            to: 'kusuma9325@gmail.com',
            subject: 'Server Email Test',
            message: 'Testing email from server endpoint'
        })

        console.log('✅ Server email endpoint responded successfully')
        console.log(`   Response: ${JSON.stringify(response.data, null, 2)}`)

    } catch (error) {
        console.log('❌ Server email endpoint failed')
        console.log(`   Error: ${error.response?.data?.message || error.message}`)
        console.log('\n💡 Make sure your server is running on port 3001')
    }
}

async function runDebug() {
    console.log('🚀 Email Debug Test Started\n')

    const directEmailWorked = await debugEmailSetup()

    if (directEmailWorked) {
        await testServerEmailEndpoint()
    } else {
        console.log('\n⚠️  Skipping server test due to direct email failure')
    }

    console.log('\n📋 Debug Summary:')
    console.log('1. ✅ Check environment variables')
    console.log('2. 🧪 Test direct Resend API call')
    console.log('3. 🌐 Test server email endpoint')
    console.log('\n💡 Next Steps:')
    console.log('• Check your email inbox (including spam)')
    console.log('• If no email received, check Resend dashboard for delivery logs')
    console.log('• Verify your Resend API key is active')

    console.log('\n✨ Debug completed!')
}

runDebug().catch(console.error)