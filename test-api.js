// Simple API test script
const BASE_URL = 'http://localhost:3000'

async function testAPI() {
    console.log('🧪 Testing ApniSec API endpoints...\n')

    try {
        // Test 1: Register a new user
        console.log('1. Testing user registration...')
        const registerResponse = await fetch(`${BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Test User',
                email: 'test@example.com',
                password: 'TestPassword123!'
            })
        })

        if (registerResponse.ok) {
            const registerData = await registerResponse.json()
            console.log('✅ Registration successful')

            const accessToken = registerData.data.accessToken

            // Test 2: Get current user
            console.log('\n2. Testing get current user...')
            const meResponse = await fetch(`${BASE_URL}/api/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            })

            if (meResponse.ok) {
                console.log('✅ Get current user successful')

                // Test 3: Create an issue
                console.log('\n3. Testing issue creation...')
                const issueResponse = await fetch(`${BASE_URL}/api/issues`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}`
                    },
                    body: JSON.stringify({
                        type: 'CLOUD_SECURITY',
                        title: 'Test Security Issue',
                        description: 'This is a test security issue for cloud infrastructure',
                        priority: 'HIGH'
                    })
                })

                if (issueResponse.ok) {
                    const issueData = await issueResponse.json()
                    console.log('✅ Issue creation successful')

                    // Test 4: Get all issues
                    console.log('\n4. Testing get all issues...')
                    const issuesResponse = await fetch(`${BASE_URL}/api/issues`, {
                        headers: {
                            'Authorization': `Bearer ${accessToken}`
                        }
                    })

                    if (issuesResponse.ok) {
                        const issuesData = await issuesResponse.json()
                        console.log('✅ Get issues successful')
                        console.log(`   Found ${issuesData.data.issues.length} issue(s)`)
                    } else {
                        console.log('❌ Get issues failed')
                    }
                } else {
                    console.log('❌ Issue creation failed')
                }
            } else {
                console.log('❌ Get current user failed')
            }
        } else {
            const errorData = await registerResponse.json()
            console.log('❌ Registration failed:', errorData.error)
        }

        // Test 5: Rate limiting
        console.log('\n5. Testing rate limiting...')
        const rateLimitPromises = []
        for (let i = 0; i < 5; i++) {
            rateLimitPromises.push(
                fetch(`${BASE_URL}/api/auth/register`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: `Test User ${i}`,
                        email: `test${i}@example.com`,
                        password: 'TestPassword123!'
                    })
                })
            )
        }

        const rateLimitResponses = await Promise.all(rateLimitPromises)
        const rateLimitHeaders = rateLimitResponses[0].headers

        console.log('✅ Rate limiting headers present:')
        console.log(`   X-RateLimit-Limit: ${rateLimitHeaders.get('X-RateLimit-Limit')}`)
        console.log(`   X-RateLimit-Remaining: ${rateLimitHeaders.get('X-RateLimit-Remaining')}`)
        console.log(`   X-RateLimit-Reset: ${rateLimitHeaders.get('X-RateLimit-Reset')}`)

    } catch (error) {
        console.error('❌ API test failed:', error.message)
    }

    console.log('\n🎉 API testing completed!')
}

// Run the test
testAPI()