// Test domain verification issue
require('dotenv').config()
const { Resend } = require('resend')

async function testDomainIssue() {
    console.log('🔍 Testing domain verification issue...')

    const resend = new Resend(process.env.RESEND_API_KEY)

    // Test 1: Try with info@apnisec.com (unverified domain)
    console.log('\n1️⃣ Testing with info@apnisec.com (unverified domain)...')
    try {
        const result1 = await resend.emails.send({
            from: 'info@apnisec.com',
            to: 'kusuma9325@gmail.com',
            subject: 'Test from info@apnisec.com',
            html: '<h1>Test Email</h1><p>Testing unverified domain</p>'
        })

        console.log('✅ Success with info@apnisec.com:', result1.data?.id)
    } catch (error) {
        console.log('❌ Failed with info@apnisec.com:', error.message)
    }

    // Test 2: Try with onboarding@resend.dev (verified domain)
    console.log('\n2️⃣ Testing with onboarding@resend.dev (verified domain)...')
    try {
        const result2 = await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: 'kusuma9325@gmail.com',
            subject: 'Test from onboarding@resend.dev',
            html: '<h1>Test Email</h1><p>Testing verified domain</p>'
        })

        console.log('✅ Success with onboarding@resend.dev:', result2.data?.id)
    } catch (error) {
        console.log('❌ Failed with onboarding@resend.dev:', error.message)
    }

    console.log('\n📋 Diagnosis:')
    console.log('- If info@apnisec.com fails: Domain needs verification')
    console.log('- If onboarding@resend.dev works: Use this for testing')
    console.log('- Check your email inbox for successful deliveries')
}

testDomainIssue()