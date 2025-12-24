// Test registration API
async function testRegister() {
    try {
        console.log('Testing registration API...')

        const response = await fetch('http://localhost:3000/api/auth/register', {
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

        console.log('Response status:', response.status)
        console.log('Response headers:', Object.fromEntries(response.headers.entries()))

        const data = await response.text()
        console.log('Response body:', data)

        if (!response.ok) {
            console.error('Registration failed with status:', response.status)
        } else {
            console.log('Registration successful!')
        }
    } catch (error) {
        console.error('Error testing registration:', error)
    }
}

testRegister()