// Test DELETE endpoint directly
async function testDelete() {
    console.log('🧪 Testing DELETE endpoint...')

    try {
        // First login to get token
        const loginResponse = await fetch('http://localhost:3001/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'kusuma9325+emailtest@gmail.com',
                password: 'testpassword123'
            })
        })

        const loginData = await loginResponse.json()
        const token = loginData.data.accessToken

        console.log('✅ Login successful, token:', token.substring(0, 20) + '...')

        // Test simple DELETE endpoint
        console.log('🧪 Testing simple DELETE endpoint...')
        const testResponse = await fetch('http://localhost:3001/api/test-delete', {
            method: 'DELETE'
        })

        if (testResponse.ok) {
            const testData = await testResponse.json()
            console.log('✅ Test DELETE successful:', testData)
        } else {
            console.log('❌ Test DELETE failed:', testResponse.status, testResponse.statusText)
        }

        // Get issues to find one to delete
        console.log('🔍 Getting issues...')
        const issuesResponse = await fetch('http://localhost:3001/api/issues', {
            headers: { 'Authorization': `Bearer ${token}` }
        })

        const issuesData = await issuesResponse.json()
        console.log('📋 Issues found:', issuesData.data.issues.length)

        if (issuesData.data.issues.length > 0) {
            const issueId = issuesData.data.issues[0].id
            console.log('🗑️ Attempting to delete issue:', issueId)

            const deleteResponse = await fetch(`http://localhost:3001/api/issues/${issueId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (deleteResponse.ok) {
                const deleteData = await deleteResponse.json()
                console.log('✅ Delete successful:', deleteData)
            } else {
                console.log('❌ Delete failed:', deleteResponse.status, deleteResponse.statusText)
                const errorText = await deleteResponse.text()
                console.log('Error details:', errorText)
            }
        }

    } catch (error) {
        console.error('❌ Test failed:', error.message)
    }
}

testDelete()