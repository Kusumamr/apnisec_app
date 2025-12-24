// Debug environment variables
require('dotenv').config()
console.log('🔍 Environment Variables Debug:')
console.log('RESEND_API_KEY:', process.env.RESEND_API_KEY ? 'Set (' + process.env.RESEND_API_KEY.substring(0, 10) + '...)' : 'NOT SET')
console.log('FROM_EMAIL:', process.env.FROM_EMAIL || 'NOT SET')
console.log('NODE_ENV:', process.env.NODE_ENV || 'NOT SET')

// Test if we can load the Resend module
try {
    const { Resend } = require('resend')
    console.log('✅ Resend module loaded successfully')

    const resend = new Resend(process.env.RESEND_API_KEY)
    console.log('✅ Resend instance created successfully')
} catch (error) {
    console.error('❌ Error loading Resend:', error.message)
}