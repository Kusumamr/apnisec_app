// Test script for email functionality
// const fetch = require('node-fetch') // Not needed in Node.js 18+

const API_BASE = 'http://localhost:3001'

// Test data
const testUser = {
    name: 'Test User',
    email: 'kusuma9325@gmail.com', // ⚠️ REPLACE WITH YOUR ACTUAL EMAIL
    password: 'testpassword123'
}

async function testEmailIntegration() {
    console.log('🧪 Testing Email Integration...\n')

    try {
        // Test 1: Registration with welcome email
        console.log('1️⃣ Testing Registration + Welcome Email...')
        const registerResponse = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testUser)
        })

        const registerData = await registerResponse.json()

        if (registerResponse.ok) {
            console.log('✅ Registration successful')
            console.log('📧 Welcome email should be sent to:', testUser.email)

            const token = registerData.data.accessToken

            // Test 2: Issue creation with notification email
            console.log('\n2️⃣ Testing Issue Creation + Notification Email...')
            const issueResponse = await fetch(`${API_BASE}/api/issues`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    type: 'CLOUD_SECURITY',
                    title: 'Test Security Issue',
                    description: 'This is a test issue to verify email notifications work correctly.',
                    priority: 'HIGH'
                })
            })

            const issueData = await issueResponse.json()

            if (issueResponse.ok) {
                console.log('✅ Issue creation successful')
                console.log('📧 Issue notification email should be sent to:', testUser.email)
            } else {
                console.log('❌ Issue creation failed:', issueData.error)
            }

            // Test 3: Profile update with confirmation email
            console.log('\n3️⃣ Testing Profile Update + Confirmation Email...')
            const profileResponse = await fetch(`${API_BASE}/api/users/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: 'Updated Test User',
                    email: testUser.email
                })
            })

            const profileData = await profileResponse.json()

            if (profileResponse.ok) {
                console.log('✅ Profile update successful')
                console.log('📧 Profile update email should be sent to:', testUser.email)
            } else {
                console.log('❌ Profile update failed:', profileData.error)
            }

        } else {
            console.log('❌ Registration failed:', registerData.error)

            // If user already exists, try to login and test other features
            if (registerData.error.includes('already exists')) {
                console.log('\n🔄 User exists, trying to login...')

                const loginResponse = await fetch(`${API_BASE}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: testUser.email,
                        password: testUser.password
                    })
                })

                const loginData = await loginResponse.json()

                if (loginResponse.ok) {
                    console.log('✅ Login successful')
                    const token = loginData.data.accessToken

                    // Test issue creation with existing user
                    console.log('\n2️⃣ Testing Issue Creation + Notification Email...')
                    const issueResponse = await fetch(`${API_BASE}/api/issues`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            type: 'VAPT',
                            title: 'Another Test Security Issue',
                            description: 'Testing email notifications for existing user.',
                            priority: 'MEDIUM'
                        })
                    })

                    const issueData = await issueResponse.json()

                    if (issueResponse.ok) {
                        console.log('✅ Issue creation successful')
                        console.log('📧 Issue notification email should be sent to:', testUser.email)
                    } else {
                        console.log('❌ Issue creation failed:', issueData.error)
                    }
                }
            }
        }

        // Test 4: Password reset email
        console.log('\n4️⃣ Testing Password Reset Email...')
        const resetResponse = await fetch(`${API_BASE}/api/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testUser.email })
        })

        const resetData = await resetResponse.json()

        if (resetResponse.ok) {
            console.log('✅ Password reset request successful')
            console.log('📧 Password reset email should be sent to:', testUser.email)
        } else {
            console.log('❌ Password reset failed:', resetData.error)
        }

    } catch (error) {
        console.error('❌ Test failed with error:', error.message)
    }

    console.log('\n📋 Test Summary:')
    console.log('- Check your email inbox for the following emails:')
    console.log('  1. Welcome email (if registration was successful)')
    console.log('  2. Issue creation notification email')
    console.log('  3. Profile update confirmation email (if profile update was successful)')
    console.log('  4. Password reset email')
    console.log('\n⚠️  Note: Make sure to update the email address in this script to your actual email')
    console.log('⚠️  Note: Make sure your RESEND_API_KEY is set correctly in .env file')
}

// Run the test
testEmailIntegration()