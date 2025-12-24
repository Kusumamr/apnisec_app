// Comprehensive email functionality test
async function testAllEmails() {
    console.log('🧪 Testing ALL Email Functionality...\n')

    try {
        // Test 1: Registration with welcome email
        console.log('1️⃣ Testing Registration + Welcome Email...')
        const registerResponse = await fetch('http://localhost:3001/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Complete Test User',
                email: 'kusuma9325+complete@gmail.com',
                password: 'testpassword123'
            })
        })

        if (registerResponse.ok) {
            const registerData = await registerResponse.json()
            const token = registerData.data.accessToken
            console.log('✅ Registration successful - Welcome email sent')

            // Test 2: Create issue with notification email
            console.log('\n2️⃣ Testing Issue Creation + Notification Email...')
            const issueResponse = await fetch('http://localhost:3001/api/issues', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    type: 'CLOUD_SECURITY',
                    title: 'Complete Test Security Issue',
                    description: 'This is a comprehensive test issue to verify all email functionality.',
                    priority: 'HIGH'
                })
            })

            if (issueResponse.ok) {
                const issueData = await issueResponse.json()
                const issueId = issueData.data.issue.id
                console.log('✅ Issue created - Notification email sent')

                // Test 3: Update issue with update email
                console.log('\n3️⃣ Testing Issue Update + Update Email...')
                const updateResponse = await fetch(`http://localhost:3001/api/issues/${issueId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title: 'Complete Test Security Issue (UPDATED)',
                        description: 'This issue has been updated to test email notifications.',
                        status: 'IN_PROGRESS',
                        priority: 'CRITICAL'
                    })
                })

                if (updateResponse.ok) {
                    console.log('✅ Issue updated - Update email sent')
                } else {
                    console.log('❌ Issue update failed')
                }

                // Test 4: Profile update with confirmation email
                console.log('\n4️⃣ Testing Profile Update + Confirmation Email...')
                const profileResponse = await fetch('http://localhost:3001/api/users/profile', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: 'Complete Test User (Updated)',
                        email: 'kusuma9325+complete@gmail.com'
                    })
                })

                if (profileResponse.ok) {
                    console.log('✅ Profile updated - Confirmation email sent')
                } else {
                    console.log('❌ Profile update failed')
                }

            } else {
                console.log('❌ Issue creation failed')
            }

        } else {
            const errorData = await registerResponse.json()
            if (errorData.error.includes('already exists')) {
                console.log('⚠️ User already exists, testing with existing user...')

                // Login with existing user
                const loginResponse = await fetch('http://localhost:3001/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: 'kusuma9325+complete@gmail.com',
                        password: 'testpassword123'
                    })
                })

                if (loginResponse.ok) {
                    const loginData = await loginResponse.json()
                    const token = loginData.data.accessToken

                    // Test issue update with existing user
                    const issuesResponse = await fetch('http://localhost:3001/api/issues', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    })

                    const issuesData = await issuesResponse.json()
                    if (issuesData.data.issues.length > 0) {
                        const issue = issuesData.data.issues[0]

                        console.log('\n3️⃣ Testing Issue Update + Update Email...')
                        const updateResponse = await fetch(`http://localhost:3001/api/issues/${issue.id}`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                title: issue.title + ' (EMAIL TEST)',
                                description: issue.description + '\n\nTesting email notifications.',
                                status: 'RESOLVED',
                                priority: 'LOW'
                            })
                        })

                        if (updateResponse.ok) {
                            console.log('✅ Issue updated - Update email sent')
                        } else {
                            console.log('❌ Issue update failed')
                        }
                    }
                }
            } else {
                console.log('❌ Registration failed:', errorData.error)
            }
        }

        // Test 5: Password reset email
        console.log('\n5️⃣ Testing Password Reset Email...')
        const resetResponse = await fetch('http://localhost:3001/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'kusuma9325+complete@gmail.com' })
        })

        if (resetResponse.ok) {
            console.log('✅ Password reset email sent')
        } else {
            console.log('❌ Password reset failed')
        }

    } catch (error) {
        console.error('❌ Test failed:', error.message)
    }

    console.log('\n📧 Email Summary:')
    console.log('Check your inbox (kusuma9325@gmail.com) for:')
    console.log('1. Welcome email from info@apnisec.com')
    console.log('2. Issue creation notification from info@apnisec.com')
    console.log('3. Issue update notification from info@apnisec.com')
    console.log('4. Profile update confirmation from info@apnisec.com')
    console.log('5. Password reset email from info@apnisec.com')
    console.log('\n⚠️ Note: If emails don\'t arrive, check spam folder or verify domain in Resend')
}

testAllEmails()