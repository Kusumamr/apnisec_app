// Test script to verify email sending to multiple addresses
const axios = require('axios')

const BASE_URL = 'http://localhost:3001'

// Test email addresses
const testEmails = [
    'kusuma9325@gmail.com',      // Your main email (should work)
    'test@example.com',          // Generic test email
    'another@gmail.com',         // Another Gmail
    'user@yahoo.com',            // Yahoo email
    'demo@outlook.com'           // Outlook email
]

async function testEmailToMultipleAddresses() {
    console.log('📧 Testing Email Sending to Multiple Addresses\n')
    console.log('Current FROM_EMAIL: onboarding@resend.dev')
    console.log('Expected: Only kusuma9325@gmail.com will receive emails\n')

    for (const email of testEmails) {
        console.log(`\n🧪 Testing registration with: ${email}`)

        try {
            const response = await axios.post(`${BASE_URL}/api/auth/register`, {
                name: `Test User ${email.split('@')[0]}`,
                email: email,
                password: 'TestPassword123!'
            })

            if (response.data.success) {
                console.log(`✅ Registration successful for ${email}`)
                console.log(`📧 Welcome email should be sent to: ${email}`)

                if (email === 'kusuma9325@gmail.com') {
                    console.log(`   ✅ This email WILL be delivered (authorized recipient)`)
                } else {
                    console.log(`   ❌ This email will NOT be delivered (not authorized with onboarding@resend.dev)`)
                }
            } else {
                console.log(`❌ Registration failed for ${email}: ${response.data.message}`)
            }
        } catch (error) {
            if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
                console.log(`⚠️  User ${email} already exists - skipping registration`)
                console.log(`📧 But if this was a new user, email would ${email === 'kusuma9325@gmail.com' ? 'be delivered' : 'NOT be delivered'}`)
            } else {
                console.log(`❌ Error testing ${email}:`, error.response?.data?.message || error.message)
            }
        }

        // Wait a bit between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000))
    }

    console.log('\n📋 Summary:')
    console.log('✅ kusuma9325@gmail.com - Will receive emails (authorized)')
    console.log('❌ All other emails - Will NOT receive emails (not authorized)')
    console.log('\n💡 Solutions:')
    console.log('1. Add more email addresses to Resend authorized recipients')
    console.log('2. Verify your domain apnisec.com to send to ANY email address')
}

async function testIssueCreationEmails() {
    console.log('\n\n🎯 Testing Issue Creation Emails\n')

    // First, login with kusuma9325@gmail.com
    try {
        const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
            email: 'kusuma9325@gmail.com',
            password: 'your-actual-password' // You'll need to use the correct password
        })

        if (loginResponse.data.success) {
            const token = loginResponse.data.token
            console.log('✅ Logged in successfully')

            // Create an issue
            const issueResponse = await axios.post(`${BASE_URL}/api/issues`, {
                type: 'VAPT',
                title: 'Test Issue for Email Verification',
                description: 'This is a test issue to verify email sending functionality.',
                priority: 'MEDIUM'
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (issueResponse.data.success) {
                console.log('✅ Issue created successfully')
                console.log('📧 Issue creation email sent to: kusuma9325@gmail.com')
                console.log('   ✅ This email WILL be delivered')
            } else {
                console.log('❌ Failed to create issue:', issueResponse.data.message)
            }
        } else {
            console.log('❌ Login failed - cannot test issue creation emails')
            console.log('💡 Make sure you have an account with kusuma9325@gmail.com')
        }
    } catch (error) {
        console.log('❌ Error testing issue creation:', error.response?.data?.message || error.message)
        console.log('💡 Make sure you have an account with kusuma9325@gmail.com and use the correct password')
    }
}

async function runTests() {
    console.log('🚀 Email Delivery Test for Multiple Addresses\n')
    console.log('This test will show you why emails only work for kusuma9325@gmail.com\n')

    await testEmailToMultipleAddresses()
    await testIssueCreationEmails()

    console.log('\n\n🔧 How to Fix This:')
    console.log('\n📋 Option 1: Add Authorized Recipients (Quick Fix)')
    console.log('1. Go to https://resend.com and login')
    console.log('2. Go to Domains → onboarding@resend.dev')
    console.log('3. Add email addresses you want to test with')
    console.log('4. These emails will then receive your test emails')

    console.log('\n🌐 Option 2: Verify Your Domain (Production Solution)')
    console.log('1. Follow the DOMAIN_VERIFICATION_GUIDE.md')
    console.log('2. Verify apnisec.com in Resend')
    console.log('3. Change FROM_EMAIL to "info@apnisec.com"')
    console.log('4. Send emails to ANY address worldwide!')

    console.log('\n✨ Test completed!')
}

// Run tests if this file is executed directly
if (require.main === module) {
    runTests()
}

module.exports = { testEmailToMultipleAddresses, testIssueCreationEmails, runTests }