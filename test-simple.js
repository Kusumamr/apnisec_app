// Simple test
async function test() {
    console.log('Testing simple GET...')

    try {
        const response = await fetch('http://localhost:3001/api/auth/me')
        console.log('Response status:', response.status)
    } catch (error) {
        console.error('Error:', error.message)
    }
}

test()