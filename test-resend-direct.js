// Direct test of Resend API
const { Resend } = require('resend')

// Manually set the API key for testing
const RESEND_API_KEY = "re_JA46uQ3h_GhBTz9dUuf2pA7WS3kSj66z2"

async function testResendDirect() {
    console.log('🧪 Testing Resend API directly...\n')

    // Check if API key is loaded
    console.log('API Key loaded:', RESEND_API_KEY ? 'Yes' : 'No')
    console.log('API Key format:', RESEND_API_KEY ? RESEND_API_KEY.substring(0, 10) + '...' : 'Not found')

    const resend = new Resend(RESEND_API_KEY)

    try {
        console.log('📧 Attempting to send test email...')

        const result = await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: 'kusuma9325@gmail.com',
            subject: 'Test Email from ApniSec',
            html: `
                <h1>Test Email</h1>
                <p>This is a test email to verify Resend integration.</p>
                <p>If you receive this, the email service is working!</p>
            `
        })

        console.log('✅ Email sent successfully!')
        console.log('Email ID:', result.data?.id)
        console.log('Result:', result)

    } catch (error) {
        console.error('❌ Failed to send email:')
        console.error('Error message:', error.message)
        console.error('Error details:', error)

        if (error.message.includes('API key')) {
            console.log('\n🔑 API Key Issue:')
            console.log('- Make sure your API key is correct')
            console.log('- Check if the API key has expired')
            console.log('- Verify the API key has proper permissions')
        }

        if (error.message.includes('domain')) {
            console.log('\n🌐 Domain Issue:')
            console.log('- You can only send emails from verified domains')
            console.log('- For testing, you can only send to your own email (the one you used to sign up for Resend)')
            console.log('- Try verifying your domain in Resend dashboard')
        }

        if (error.message.includes('forbidden') || error.message.includes('unauthorized')) {
            console.log('\n🚫 Permission Issue:')
            console.log('- The email address kusuma9325@gmail.com might not be the one you used to sign up for Resend')
            console.log('- Try using the exact email address you used to create your Resend account')
            console.log('- Or verify your domain in Resend dashboard')
        }
    }
}

testResendDirect()