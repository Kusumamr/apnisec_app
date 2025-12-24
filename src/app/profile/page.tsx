'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/Button'
import { User, Mail, Calendar, Edit3, Save, X } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface UserStats {
    totalIssues: number
    resolvedIssues: number
    activeIssues: number
    pendingIssues: number
    issuesByType: {
        [key: string]: number
    }
}

export default function ProfilePage() {
    const { user, updateUser } = useAuth()
    const [editing, setEditing] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [stats, setStats] = useState<UserStats | null>(null)
    const [statsLoading, setStatsLoading] = useState(true)

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || ''
    })

    // Fetch user statistics
    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch('http://localhost:3001/api/users/stats', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                const data = await response.json()
                setStats(data.data.stats)
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error)
        } finally {
            setStatsLoading(false)
        }
    }

    useEffect(() => {
        if (user) {
            fetchStats()
        }
    }, [user])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess('')

        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch('http://localhost:3001/api/users/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            })

            const data = await response.json()

            if (response.ok) {
                updateUser(data.data.user)
                setEditing(false)
                setSuccess('Profile updated successfully!')
                setTimeout(() => setSuccess(''), 3000)
            } else {
                setError(data.error || 'Failed to update profile')
            }
        } catch (err: any) {
            setError('Failed to update profile')
        } finally {
            setLoading(false)
        }
    }

    const handleCancel = () => {
        setFormData({
            name: user?.name || '',
            email: user?.email || ''
        })
        setEditing(false)
        setError('')
        setSuccess('')
    }

    if (!user) return null

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-900">
                <Navbar />

                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-semibold text-white mb-2">
                            Profile Settings
                        </h1>
                        <p className="text-slate-400">
                            Manage your account information and preferences
                        </p>
                    </div>

                    {/* Profile Content */}
                    <div className="bg-slate-800 rounded-lg border border-slate-700">
                        {/* Profile Header */}
                        <div className="p-6 border-b border-slate-700">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center">
                                        <User className="w-8 h-8 text-slate-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold text-white">{user.name}</h2>
                                        <p className="text-slate-400">{user.email}</p>
                                        <div className="flex items-center mt-1 text-sm text-slate-500">
                                            <Calendar className="w-4 h-4 mr-1" />
                                            Member since {formatDate(user.createdAt)}
                                        </div>
                                    </div>
                                </div>
                                {!editing && (
                                    <Button
                                        onClick={() => setEditing(true)}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                                    >
                                        <Edit3 className="w-4 h-4 mr-2" />
                                        Edit Profile
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Profile Form */}
                        <div className="p-6">
                            {/* Success/Error Messages */}
                            {success && (
                                <div className="mb-6 rounded-lg bg-green-900/50 border border-green-700 p-4">
                                    <p className="text-sm text-green-300">{success}</p>
                                </div>
                            )}

                            {error && (
                                <div className="mb-6 rounded-lg bg-red-900/50 border border-red-700 p-4">
                                    <p className="text-sm text-red-300">{error}</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Name Field */}
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <User className="h-5 w-5 text-slate-500" />
                                            </div>
                                            <input
                                                type="text"
                                                id="name"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                disabled={!editing}
                                                className={`block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${!editing
                                                    ? 'bg-slate-700 border-slate-600 text-slate-400 cursor-not-allowed'
                                                    : 'bg-slate-700 border-slate-600 text-white'
                                                    }`}
                                                placeholder="Enter your full name"
                                            />
                                        </div>
                                    </div>

                                    {/* Email Field */}
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Mail className="h-5 w-5 text-slate-500" />
                                            </div>
                                            <input
                                                type="email"
                                                id="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                disabled={!editing}
                                                className={`block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${!editing
                                                    ? 'bg-slate-700 border-slate-600 text-slate-400 cursor-not-allowed'
                                                    : 'bg-slate-700 border-slate-600 text-white'
                                                    }`}
                                                placeholder="Enter your email address"
                                            />
                                        </div>
                                    </div>

                                    {/* Account Created */}
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-300 mb-2">
                                            Account Created
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Calendar className="h-5 w-5 text-slate-500" />
                                            </div>
                                            <input
                                                type="text"
                                                value={formatDate(user.createdAt)}
                                                disabled
                                                className="block w-full pl-10 pr-3 py-3 border border-slate-600 rounded-lg bg-slate-700 text-slate-400 cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                {editing && (
                                    <div className="mt-6 flex justify-end space-x-3">
                                        <Button
                                            type="button"
                                            onClick={handleCancel}
                                            disabled={loading}
                                            className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg flex items-center"
                                        >
                                            <X className="w-4 h-4 mr-2" />
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            loading={loading}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                                        >
                                            <Save className="w-4 h-4 mr-2" />
                                            Save Changes
                                        </Button>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>

                    {/* Account Statistics */}
                    <div className="mt-8 bg-slate-800 rounded-lg border border-slate-700">
                        <div className="px-6 py-4 border-b border-slate-700">
                            <h2 className="text-lg font-semibold text-white">Account Statistics</h2>
                        </div>
                        <div className="p-6">
                            {statsLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="text-center p-4 bg-slate-700 rounded-lg">
                                        <div className="text-2xl font-semibold text-white">
                                            {stats?.totalIssues || 0}
                                        </div>
                                        <div className="text-sm text-slate-400 mt-1">Total Issues Created</div>
                                    </div>
                                    <div className="text-center p-4 bg-slate-700 rounded-lg">
                                        <div className="text-2xl font-semibold text-white">
                                            {stats?.resolvedIssues || 0}
                                        </div>
                                        <div className="text-sm text-slate-400 mt-1">Issues Resolved</div>
                                    </div>
                                    <div className="text-center p-4 bg-slate-700 rounded-lg">
                                        <div className="text-2xl font-semibold text-white">
                                            {stats?.activeIssues || 0}
                                        </div>
                                        <div className="text-sm text-slate-400 mt-1">Active Issues</div>
                                    </div>
                                </div>
                            )}

                            {/* Issue Types Breakdown */}
                            {stats && stats.totalIssues > 0 && (
                                <div className="mt-6 pt-6 border-t border-slate-700">
                                    <h3 className="text-md font-medium text-white mb-4">Issues by Type</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="text-center p-3 bg-slate-600 rounded-lg">
                                            <div className="text-lg font-semibold text-blue-400">
                                                {stats.issuesByType?.CLOUD_SECURITY || 0}
                                            </div>
                                            <div className="text-xs text-slate-400 mt-1">Cloud Security</div>
                                        </div>
                                        <div className="text-center p-3 bg-slate-600 rounded-lg">
                                            <div className="text-lg font-semibold text-green-400">
                                                {stats.issuesByType?.VAPT || 0}
                                            </div>
                                            <div className="text-xs text-slate-400 mt-1">VAPT</div>
                                        </div>
                                        <div className="text-center p-3 bg-slate-600 rounded-lg">
                                            <div className="text-lg font-semibold text-purple-400">
                                                {stats.issuesByType?.RETEAM_ASSESSMENT || 0}
                                            </div>
                                            <div className="text-xs text-slate-400 mt-1">Red Team Assessment</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    )
}