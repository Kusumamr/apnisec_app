// Test database connection
const { PrismaClient } = require('@prisma/client')

async function testDatabase() {
    const prisma = new PrismaClient()

    try {
        console.log('Testing database connection...')

        // Test connection
        await prisma.$connect()
        console.log('✅ Database connected successfully!')

        // Test creating a user
        const testUser = await prisma.user.create({
            data: {
                name: 'Test User',
                email: 'test@example.com',
                password: 'hashedpassword123'
            }
        })

        console.log('✅ User created successfully:', testUser)

        // Clean up - delete the test user
        await prisma.user.delete({
            where: { id: testUser.id }
        })

        console.log('✅ Test user cleaned up')

    } catch (error) {
        console.error('❌ Database test failed:', error)
    } finally {
        await prisma.$disconnect()
    }
}

testDatabase()