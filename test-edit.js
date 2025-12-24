// Test edit issue functionality
async function testEditIssue() {
    console.log('🧪 Testing Edit Issue functionality...')

    try {
        // Login first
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

        console.log('✅ Login successful')

        // Get existing issues
        const issuesResponse = await fetch('http://localhost:3001/api/issues', {
            headers: { 'Authorization': `Bearer ${token}` }
        })

        const issuesData = await issuesResponse.json()
        console.log('📋 Found issues:', issuesData.data.issues.length)

        if (issuesData.data.issues.length > 0) {
            const issue = issuesData.data.issues[0]
            console.log('🔍 Testing edit on issue:', issue.id, '-', issue.title)

            // Update the issue
            const updateData = {
                title: issue.title + ' (UPDATED)',
                description: issue.description + '\n\nThis issue has been updated via API test.',
                type: issue.type,
                priority: 'HIGH',
                status: 'IN_PROGRESS'
            }

            const updateResponse = await fetch(`http://localhost:3001/api/issues/${issue.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updateData)
            })

            if (updateResponse.ok) {
                const updateResult = await updateResponse.json()
                console.log('✅ Issue updated successfully!')
                console.log('📝 New title:', updateResult.data.issue.title)
                console.log('🔄 New status:', updateResult.data.issue.status)
                console.log('⚡ New priority:', updateResult.data.issue.priority)
            } else {
                const errorData = await updateResponse.json()
                console.log('❌ Update failed:', errorData.error)
            }
        } else {
            console.log('⚠️ No issues found to edit. Create an issue first.')
        }

    } catch (error) {
        console.error('❌ Test failed:', error.message)
    }
}

testEditIssue()