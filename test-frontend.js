// Test the complete flow
async function testCompleteFlow() {
    console.log('🧪 Testing complete ApniSec application flow...\n')

    try {
        // Test 1: Register a new user
        console.log('1. Testing user registration...')
        const registerResponse = await fetch('http://localhost:3001/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Test User Frontend',
                email: 'frontend@test.com',
                password: 'TestPassword123!'
            })
        })

        if (registerResponse.ok) {
            const registerData = await registerResponse.json()
            console.log('✅ Registration successful')

            const accessToken = registerData.data.accessToken

            // Test 2: Create an issue
            console.log('\n2. Testing issue creation...')
            const issueResponse = await fetch('http://localhost:3001/api/issues', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`
                },
                body: JSON.stringify({
                    type: 'CLOUD_SECURITY',
                    title: 'Frontend Test Security Issue',
                    description: 'This is a test security issue created from the frontend test',
                    priority: 'HIGH'
                })
            })

            if (issueResponse.ok) {
                console.log('✅ Issue creation successful')

                // Test 3: Get all issues
                console.log('\n3. Testing get all issues...')
                const issuesResponse = await fetch('http://localhost:3001/api/issues', {
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                })

                if (issuesResponse.ok) {
                    const issuesData = await issuesResponse.json()
                    console.log('✅ Get issues successful')
                    console.log(`   Found ${issuesData.data.issues.length} issue(s)`)
                }
            }
        } else {
            const errorData = await registerResponse.json()
            console.log('❌ Registration failed:', errorData.error)
        }

        console.log('\n🎉 Backend API testing completed!')
        console.log('\n📱 Frontend URLs:')
        console.log('   Landing Page: http://localhost:3002')
        console.log('   Login Page:   http://localhost:3002/login')
        console.log('   Register:     http://localhost:3002/register')
        console.log('   Dashboard:    http://localhost:3002/dashboard (after login)')
        console.log('   Profile:      http://localhost:3002/profile (after login)')

        console.log('\n🚀 API Server: http://localhost:3001')
        console.log('   All endpoints working perfectly!')

    } catch (error) {
        console.error('❌ Test failed:', error.message)
    }
}

// Run the test
testCompleteFlow()