// Test with working domain
async function testWorkingEmail() {
    console.log('🧪 Testing with verified domain...')

    try {
        // Test registration with verified domain
        console.log('1️⃣ Testing Registration with verified domain...')
        const registerResponse = await fetch('http://localhost:3001/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Working Email Test',
                email: 'kusuma9325+working@gmail.com',
                password: 'testpassword123'
            })
        })

        if (registerResponse.ok) {
            const registerData = await registerResponse.json()
            const token = registerData.data.accessToken
            console.log('✅ Registration successful')

            // Test issue creation
            console.log('\n2️⃣ Testing Issue Creation...')
            const issueResponse = await fetch('http://localhost:3001/api/issues', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    type: 'VAPT',
                    title: 'Working Email Test Issue',
                    description: 'This issue tests the working email configuration.',
                    priority: 'MEDIUM'
                })
            })

            if (issueResponse.ok) {
                const issueData = await issueResponse.json()
                console.log('✅ Issue created successfully')

                // Test issue update
                console.log('\n3️⃣ Testing Issue Update...')
                const updateResponse = await fetch(`http://localhost:3001/api/issues/${issueData.data.issue.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title: 'Working Email Test Issue (UPDATED)',
                        status: 'IN_PROGRESS',
                        priority: 'HIGH'
                    })
                })

                if (updateResponse.ok) {
                    console.log('✅ Issue updated successfully')
                } else {
                    console.log('❌ Issue update failed')
                }
            } else {
                console.log('❌ Issue creation failed')
            }

        } else {
            const errorData = await registerResponse.json()
            if (errorData.error.includes('already exists')) {
                console.log('⚠️ User already exists, testing with existing user...')

                // Login and test issue update
                const loginResponse = await fetch('http://localhost:3001/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: 'kusuma9325+working@gmail.com',
                        password: 'testpassword123'
                    })
                })

                if (loginResponse.ok) {
                    const loginData = await loginResponse.json()
                    const token = loginData.data.accessToken

                    // Get issues and update one
                    const issuesResponse = await fetch('http://localhost:3001/api/issues', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    })

                    const issuesData = await issuesResponse.json()
                    if (issuesData.data.issues.length > 0) {
                        const issue = issuesData.data.issues[0]

                        console.log('\n3️⃣ Testing Issue Update with existing user...')
                        const updateResponse = await fetch(`http://localhost:3001/api/issues/${issue.id}`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                title: issue.title + ' (VERIFIED EMAIL TEST)',
                                status: 'RESOLVED',
                                priority: 'LOW'
                            })
                        })

                        if (updateResponse.ok) {
                            console.log('✅ Issue updated successfully')
                        } else {
                            console.log('❌ Issue update failed')
                        }
                    }
                }
            } else {
                console.log('❌ Registration failed:', errorData.error)
            }
        }

    } catch (error) {
        console.error('❌ Test failed:', error.message)
    }

    console.log('\n📧 Check your email inbox now!')
    console.log('📬 Look for emails from: onboarding@resend.dev')
    console.log('📧 Email address: kusuma9325@gmail.com')
    console.log('⚠️ Check spam folder if not in inbox')
}

testWorkingEmail()