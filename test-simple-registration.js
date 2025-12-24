// Simple registration test
const axios = require('axios')

async function testSimpleRegistration() {
    console.log('📝 Simple Registration Test\n')

    // Use a unique email to avoid "already exists" error
    const timestamp = Date.now()
    const testUser = {
        name: 'Test User',
        email: `test${timestamp}@example.com`,
        password: 'TestPassword123!'
    }

    console.log(`🧪 Registering user: ${testUser.email}`)

    try {
        const response = await axios.post('http://localhost:3001/api/auth/register', testUser)

        console.log('✅ Registration API call successful!')
        console.log('Response:', JSON.stringify(response.data, null, 2))

        if (response.data.success) {
            console.log('\n📧 Welcome email should have been sent')
            console.log(`   From: onboarding@resend.dev`)
            console.log(`   To: ${testUser.email}`)
            console.log('\n⚠️  Note: Since this is not kusuma9325@gmail.com, the email will NOT be delivered')
            console.log('   But the API call should succeed and show email sending attempt in server logs')
        }

    } catch (error) {
        console.log('❌ Registration failed!')
        console.log('Status:', error.response?.status)
        console.log('Error:', error.response?.data)

        if (error.response?.status === 429) {
            console.log('\n⏰ Rate limited - the rate limiting is working!')
            console.log('Wait 15 minutes or restart the server to reset rate limits')
        }
    }
}

// Also test with kusuma9325@gmail.com but handle the "already exists" case
async function testExistingUser() {
    console.log('\n\n📝 Testing with Existing User (kusuma9325@gmail.com)\n')

    const existingUser = {
        name: 'Kusuma',
        email: 'kusuma9325@gmail.com',
        password: 'TestPassword123!'
    }

    console.log(`🧪 Attempting registration with: ${existingUser.email}`)

    try {
        const response = await axios.post('http://localhost:3001/api/auth/register', existingUser)

        console.log('✅ Unexpected success! User was registered')
        console.log('Response:', JSON.stringify(response.data, null, 2))
        console.log('\n📧 Welcome email should have been sent and DELIVERED')

    } catch (error) {
        if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
            console.log('✅ Expected result: User already exists')
            console.log('📧 No welcome email sent (user already registered)')
        } else if (error.response?.status === 429) {
            console.log('⏰ Rate limited - wait and try again')
        } else {
            console.log('❌ Unexpected error:', error.response?.data)
        }
    }
}

async function runTests() {
    console.log('🚀 Simple Registration Email Test\n')

    await testSimpleRegistration()
    await testExistingUser()

    console.log('\n📋 Check Server Logs:')
    console.log('• Look for email sending attempts in the server console')
    console.log('• Check for any error messages')
    console.log('• Verify the FROM_EMAIL being used')

    console.log('\n✨ Test completed!')
}

runTests().catch(console.error)