// Test script to verify rate limiting functionality
const axios = require('axios')

const BASE_URL = 'http://localhost:3001'

async function testRateLimit() {
    console.log('🧪 Testing Rate Limiting...\n')

    try {
        // Test auth endpoint rate limiting (20 requests per 15 minutes)
        console.log('📝 Testing auth endpoint rate limiting (limit: 20 requests)...')

        const promises = []
        for (let i = 0; i < 25; i++) {
            promises.push(
                axios.post(`${BASE_URL}/api/auth/login`, {
                    email: 'test@example.com',
                    password: 'wrongpassword'
                }).catch(error => ({
                    status: error.response?.status,
                    headers: error.response?.headers,
                    data: error.response?.data
                }))
            )
        }

        const results = await Promise.all(promises)

        let successCount = 0
        let rateLimitCount = 0
        let lastHeaders = null

        results.forEach((result, index) => {
            if (result.status === 429) {
                rateLimitCount++
                lastHeaders = result.headers
                if (rateLimitCount === 1) {
                    console.log(`❌ Request ${index + 1}: Rate limited (429)`)
                    console.log('   Rate limit headers:', {
                        limit: result.headers['x-ratelimit-limit'],
                        remaining: result.headers['x-ratelimit-remaining'],
                        reset: result.headers['x-ratelimit-reset']
                    })
                }
            } else {
                successCount++
                if (index < 5 || index === 19) {
                    console.log(`✅ Request ${index + 1}: Processed (${result.status || result.response?.status})`)
                    if (result.headers || result.response?.headers) {
                        const headers = result.headers || result.response?.headers
                        console.log('   Rate limit headers:', {
                            limit: headers['x-ratelimit-limit'],
                            remaining: headers['x-ratelimit-remaining'],
                            reset: headers['x-ratelimit-reset']
                        })
                    }
                }
            }
        })

        console.log(`\n📊 Results:`)
        console.log(`   ✅ Successful requests: ${successCount}`)
        console.log(`   ❌ Rate limited requests: ${rateLimitCount}`)
        console.log(`   Expected: ~20 successful, ~5 rate limited`)

        if (rateLimitCount > 0) {
            console.log('\n🎉 Rate limiting is working correctly!')

            if (lastHeaders) {
                const resetTime = parseInt(lastHeaders['x-ratelimit-reset']) * 1000
                const now = Date.now()
                const waitTime = Math.max(0, resetTime - now)
                console.log(`⏰ Rate limit will reset in ${Math.ceil(waitTime / 1000)} seconds`)
            }
        } else {
            console.log('\n⚠️  Rate limiting might not be working - all requests succeeded')
        }

    } catch (error) {
        console.error('❌ Test failed:', error.message)
    }
}

async function testDifferentEndpoints() {
    console.log('\n🔄 Testing different endpoint limits...\n')

    try {
        // Test regular API endpoint (100 requests per 15 minutes)
        console.log('📊 Testing regular API endpoint rate limiting...')

        const response = await axios.get(`${BASE_URL}/api/auth/me`, {
            headers: {
                'Authorization': 'Bearer invalid-token'
            }
        }).catch(error => ({
            status: error.response?.status,
            headers: error.response?.headers,
            data: error.response?.data
        }))

        console.log('✅ Regular API endpoint response:', response.status)
        if (response.headers) {
            console.log('   Rate limit headers:', {
                limit: response.headers['x-ratelimit-limit'],
                remaining: response.headers['x-ratelimit-remaining'],
                reset: response.headers['x-ratelimit-reset']
            })
        }

        // Test debug endpoint (200 requests per 15 minutes)
        console.log('\n🧪 Testing debug endpoint rate limiting...')

        const debugResponse = await axios.delete(`${BASE_URL}/api/test-delete`).catch(error => ({
            status: error.response?.status,
            headers: error.response?.headers,
            data: error.response?.data
        }))

        console.log('✅ Debug endpoint response:', debugResponse.status)
        if (debugResponse.headers) {
            console.log('   Rate limit headers:', {
                limit: debugResponse.headers['x-ratelimit-limit'],
                remaining: debugResponse.headers['x-ratelimit-remaining'],
                reset: debugResponse.headers['x-ratelimit-reset']
            })
        }

    } catch (error) {
        console.error('❌ Endpoint test failed:', error.message)
    }
}

async function runTests() {
    console.log('🚀 Starting Rate Limiting Tests\n')
    console.log('Make sure your server is running on port 3001\n')

    await testRateLimit()
    await testDifferentEndpoints()

    console.log('\n✨ Rate limiting tests completed!')
    console.log('\n📋 Rate Limiting Configuration:')
    console.log('   🔐 Auth endpoints: 20 requests per 15 minutes')
    console.log('   🔑 Password reset: 10 requests per 15 minutes')
    console.log('   📊 Regular API: 100 requests per 15 minutes')
    console.log('   🧪 Debug endpoints: 200 requests per 15 minutes')
}

// Run tests if this file is executed directly
if (require.main === module) {
    runTests()
}

module.exports = { testRateLimit, testDifferentEndpoints, runTests }