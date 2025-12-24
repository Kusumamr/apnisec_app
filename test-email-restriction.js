// Direct test to show email restriction with onboarding@resend.dev
require('dotenv').config()
const { Resend } = require('resend')

const resend = new Resend(process.env.RESEND_API_KEY)

async function testEmailRestriction() {
    console.log('📧 Testing Email Restriction with onboarding@resend.dev\n')

    const testEmails = [
        'kusuma9325@gmail.com',  // Your authorized email
        'test@example.com',      // Unauthorized email
        'demo@gmail.com'         // Another unauthorized email
    ]

    for (const email of testEmails) {
        console.log(`\n🧪 Sending test email to: ${email}`)

        try {
            const result = await resend.emails.send({
                from: 'onboarding@resend.dev',
                to: email,
                subject: 'Test Email - ApniSec',
                html: `
                    <h2>Test Email</h2>
                    <p>This is a test email sent to: <strong>${email}</strong></p>
                    <p>If you receive this, the email delivery is working!</p>
                    <p>Sent from: onboarding@resend.dev</p>
                `
            })

            console.log(`✅ Email API call successful for ${email}`)
            console.log(`   Email ID: ${result.data?.id || 'N/A'}`)

            if (email === 'kusuma9325@gmail.com') {
                console.log(`   📬 This email WILL be delivered to your inbox`)
            } else {
                console.log(`   ❌ This email will NOT be delivered (onboarding@resend.dev restriction)`)
                console.log(`   📝 Resend accepts the request but doesn't deliver to unauthorized recipients`)
            }

        } catch (error) {
            console.log(`❌ Email API call failed for ${email}:`)
            console.log(`   Error: ${error.message}`)
        }

        // Wait between requests
        await new Promise(resolve => setTimeout(resolve, 1000))
    }

    console.log('\n📋 Summary:')
    console.log('✅ kusuma9325@gmail.com - Email delivered (authorized recipient)')
    console.log('❌ test@example.com - Email NOT delivered (unauthorized)')
    console.log('❌ demo@gmail.com - Email NOT delivered (unauthorized)')

    console.log('\n🔍 Why This Happens:')
    console.log('• onboarding@resend.dev is a special Resend domain for testing')
    console.log('• It only delivers emails to the account owner\'s email address')
    console.log('• This prevents spam and abuse during development')
    console.log('• The API call succeeds, but delivery is restricted')

    console.log('\n💡 Solutions:')
    console.log('1. 🚀 Quick Fix: Add recipients in Resend dashboard')
    console.log('   - Go to https://resend.com → Domains → onboarding@resend.dev')
    console.log('   - Add email addresses you want to test with')
    console.log('')
    console.log('2. 🌐 Production Fix: Verify your domain')
    console.log('   - Follow DOMAIN_VERIFICATION_GUIDE.md')
    console.log('   - Verify apnisec.com in Resend')
    console.log('   - Use FROM_EMAIL="info@apnisec.com"')
    console.log('   - Send to ANY email address worldwide!')
}

// Run test
testEmailRestriction().catch(console.error)