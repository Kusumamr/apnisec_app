// Test registration email functionality
const axios = require('axios')

async function testRegistrationEmail() {
    console.log('📝 Testing Registration Email Functionality\n')

    const testUser = {
        name: 'Test User Email',
        email: 'kusuma9325@gmail.com',
        password: 'TestPassword123!'
    }

    console.log(`🧪 Attempting to register user: ${testUser.email}`)

    try {
        const response = await axios.post('http://localhost:3001/api/auth/register', testUser)

        if (response.data.success) {
            console.log('✅ Registration successful!')
            console.log(`   User ID: ${response.data.user?.id || 'N/A'}`)
            console.log(`   Email: ${response.data.user?.email || 'N/A'}`)
            console.log('📧 Welcome email should have been sent')
            console.log('\n📬 Check your email inbox for the welcome email')
        } else {
            console.log('❌ Registration failed:', response.data.message)
        }

    } catch (error) {
        if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
            console.log('⚠️  User already exists - this is expected')
            console.log('📧 No welcome email sent (user already registered)')

            // Try to create an issue instead to test issue creation email
            console.log('\n🎯 Testing issue creation email instead...')
            await testIssueCreationEmail()

        } else if (error.response?.status === 429) {
            console.log('⏰ Rate limited - wait a moment and try again')
        } else {
            console.log('❌ Registration error:', error.response?.data?.message || error.message)
        }
    }
}

async function testIssueCreationEmail() {
    console.log('\n🎯 Testing Issue Creation Email...')

    // First login
    try {
        const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
            email: 'kusuma9325@gmail.com',
            password: 'your-password-here' // You'll need to use the correct password
        })

        if (loginResponse.data.success) {
            const token = loginResponse.data.token
            console.log('✅ Login successful')

            // Create an issue
            const issueResponse = await axios.post('http://localhost:3001/api/issues', {
                type: 'VAPT',
                title: 'Email Test Issue',
                description: 'This is a test issue to verify email functionality.',
                priority: 'MEDIUM'
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (issueResponse.data.success) {
                console.log('✅ Issue created successfully!')
                console.log(`   Issue ID: ${issueResponse.data.issue?.id || 'N/A'}`)
                console.log('📧 Issue creation email should have been sent')
                console.log('\n📬 Check your email inbox for the issue creation email')
            } else {
                console.log('❌ Issue creation failed:', issueResponse.data.message)
            }

        } else {
            console.log('❌ Login failed - cannot test issue creation email')
            console.log('💡 Make sure you have an account with kusuma9325@gmail.com')
        }

    } catch (error) {
        if (error.response?.status === 429) {
            console.log('⏰ Rate limited - wait a moment and try again')
        } else {
            console.log('❌ Login/Issue creation error:', error.response?.data?.message || error.message)
            console.log('💡 Make sure you have an account with kusuma9325@gmail.com and use the correct password')
        }
    }
}

async function runTest() {
    console.log('🚀 Email Functionality Test\n')
    console.log('Testing email sending for kusuma9325@gmail.com\n')

    await testRegistrationEmail()

    console.log('\n📋 What to check:')
    console.log('1. 📧 Check your email inbox: kusuma9325@gmail.com')
    console.log('2. 📁 Check spam/junk folder')
    console.log('3. 🔍 Look for emails from: onboarding@resend.dev')
    console.log('4. ⏰ Emails may take 1-2 minutes to arrive')

    console.log('\n💡 If no emails arrive:')
    console.log('• Check Resend dashboard for delivery logs')
    console.log('• Verify your Resend API key is active')
    console.log('• Make sure onboarding@resend.dev is authorized for your account')

    console.log('\n✨ Test completed!')
}

runTest().catch(console.error)