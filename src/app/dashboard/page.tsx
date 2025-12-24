'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/Button'
import { Issue, IssueType, Status, Priority } from '@/lib/types'
import { getIssueTypeLabel, getStatusColor, getPriorityColor, formatDateTime } from '@/lib/utils'
import { Plus, Search, Edit, Trash2, Shield, X } from 'lucide-react'

export default function DashboardPage() {
    const { user } = useAuth()
    const [issues, setIssues] = useState<Issue[]>([])
    const [loading, setLoading] = useState(true)
    const [showCreateForm, setShowCreateForm] = useState(false)
    const [filter, setFilter] = useState<IssueType | ''>('')
    const [searchTerm, setSearchTerm] = useState('')

    // Create issue form state
    const [newIssue, setNewIssue] = useState({
        type: IssueType.CLOUD_SECURITY,
        title: '',
        description: '',
        priority: Priority.MEDIUM
    })

    // Edit issue state
    const [editingIssue, setEditingIssue] = useState<Issue | null>(null)
    const [editForm, setEditForm] = useState({
        type: IssueType.CLOUD_SECURITY,
        title: '',
        description: '',
        priority: Priority.MEDIUM,
        status: Status.OPEN
    })

    useEffect(() => {
        fetchIssues()
    }, [filter])

    const fetchIssues = async () => {
        try {
            const token = localStorage.getItem('accessToken')
            const url = filter ? `http://localhost:3001/api/issues?type=${filter}` : 'http://localhost:3001/api/issues'

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                const data = await response.json()
                setIssues(data.data.issues)
            }
        } catch (error) {
            console.error('Failed to fetch issues:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreateIssue = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch('http://localhost:3001/api/issues', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newIssue)
            })

            if (response.ok) {
                setShowCreateForm(false)
                setNewIssue({
                    type: IssueType.CLOUD_SECURITY,
                    title: '',
                    description: '',
                    priority: Priority.MEDIUM
                })
                fetchIssues()
            }
        } catch (error) {
            console.error('Failed to create issue:', error)
        }
    }

    const handleDeleteIssue = async (issueId: string) => {
        if (!confirm('Are you sure you want to delete this issue?')) return

        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`http://localhost:3001/api/issues/${issueId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                fetchIssues()
            }
        } catch (error) {
            console.error('Failed to delete issue:', error)
        }
    }

    const handleEditIssue = (issue: Issue) => {
        setEditingIssue(issue)
        setEditForm({
            type: issue.type,
            title: issue.title,
            description: issue.description,
            priority: issue.priority,
            status: issue.status
        })
    }

    const handleUpdateIssue = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingIssue) return

        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`http://localhost:3001/api/issues/${editingIssue.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editForm)
            })

            if (response.ok) {
                setEditingIssue(null)
                fetchIssues()
            }
        } catch (error) {
            console.error('Failed to update issue:', error)
        }
    }

    const handleCancelEdit = () => {
        setEditingIssue(null)
        setEditForm({
            type: IssueType.CLOUD_SECURITY,
            title: '',
            description: '',
            priority: Priority.MEDIUM,
            status: Status.OPEN
        })
    }

    const filteredIssues = issues.filter(issue =>
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-900">
                <Navbar />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-semibold text-white mb-2">
                            Welcome back, {user?.name}
                        </h1>
                        <p className="text-slate-400">
                            Manage your security issues and track their progress
                        </p>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-400 text-sm">Total Issues</p>
                                    <p className="text-2xl font-semibold text-white">{issues.length}</p>
                                </div>
                                <Shield className="w-8 h-8 text-slate-500" />
                            </div>
                        </div>
                        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-400 text-sm">Open</p>
                                    <p className="text-2xl font-semibold text-white">
                                        {issues.filter(i => i.status === Status.OPEN).length}
                                    </p>
                                </div>
                                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            </div>
                        </div>
                        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-400 text-sm">In Progress</p>
                                    <p className="text-2xl font-semibold text-white">
                                        {issues.filter(i => i.status === Status.IN_PROGRESS).length}
                                    </p>
                                </div>
                                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                            </div>
                        </div>
                        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-400 text-sm">Resolved</p>
                                    <p className="text-2xl font-semibold text-white">
                                        {issues.filter(i => i.status === Status.RESOLVED).length}
                                    </p>
                                </div>
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            </div>
                        </div>
                    </div>

                    {/* Actions Bar */}
                    <div className="bg-slate-800 rounded-lg p-6 mb-8 border border-slate-700">
                        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                            <div className="flex flex-col sm:flex-row gap-4 items-center">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Search issues..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                <select
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value as IssueType | '')}
                                    className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">All Types</option>
                                    <option value={IssueType.CLOUD_SECURITY}>Cloud Security</option>
                                    <option value={IssueType.RETEAM_ASSESSMENT}>Reteam Assessment</option>
                                    <option value={IssueType.VAPT}>VAPT</option>
                                </select>
                            </div>

                            <Button
                                onClick={() => setShowCreateForm(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Create Issue
                            </Button>
                        </div>
                    </div>

                    {/* Create Issue Modal */}
                    {showCreateForm && (
                        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                            <div className="bg-slate-800 rounded-lg shadow-xl max-w-md w-full border border-slate-700">
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-xl font-semibold text-white">
                                            Create New Issue
                                        </h2>
                                        <button
                                            onClick={() => setShowCreateForm(false)}
                                            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5 text-slate-400" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleCreateIssue} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                                    Issue Type
                                                </label>
                                                <select
                                                    value={newIssue.type}
                                                    onChange={(e) => setNewIssue({ ...newIssue, type: e.target.value as IssueType })}
                                                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    required
                                                >
                                                    <option value={IssueType.CLOUD_SECURITY}>Cloud Security</option>
                                                    <option value={IssueType.RETEAM_ASSESSMENT}>Reteam Assessment</option>
                                                    <option value={IssueType.VAPT}>VAPT</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                                    Priority
                                                </label>
                                                <select
                                                    value={newIssue.priority}
                                                    onChange={(e) => setNewIssue({ ...newIssue, priority: e.target.value as Priority })}
                                                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                >
                                                    <option value={Priority.LOW}>Low</option>
                                                    <option value={Priority.MEDIUM}>Medium</option>
                                                    <option value={Priority.HIGH}>High</option>
                                                    <option value={Priority.CRITICAL}>Critical</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                                Title
                                            </label>
                                            <input
                                                type="text"
                                                value={newIssue.title}
                                                onChange={(e) => setNewIssue({ ...newIssue, title: e.target.value })}
                                                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Enter issue title"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                                Description
                                            </label>
                                            <textarea
                                                value={newIssue.description}
                                                onChange={(e) => setNewIssue({ ...newIssue, description: e.target.value })}
                                                rows={4}
                                                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Describe the issue in detail"
                                                required
                                            />
                                        </div>

                                        <div className="flex gap-3 pt-4">
                                            <Button
                                                type="submit"
                                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
                                            >
                                                Create Issue
                                            </Button>
                                            <Button
                                                type="button"
                                                onClick={() => setShowCreateForm(false)}
                                                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg"
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Edit Issue Modal */}
                    {editingIssue && (
                        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                            <div className="bg-slate-800 rounded-lg shadow-xl max-w-md w-full border border-slate-700">
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-xl font-semibold text-white">
                                            Edit Issue
                                        </h2>
                                        <button
                                            onClick={handleCancelEdit}
                                            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5 text-slate-400" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleUpdateIssue} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                                    Issue Type
                                                </label>
                                                <select
                                                    value={editForm.type}
                                                    onChange={(e) => setEditForm({ ...editForm, type: e.target.value as IssueType })}
                                                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    required
                                                >
                                                    <option value={IssueType.CLOUD_SECURITY}>Cloud Security</option>
                                                    <option value={IssueType.RETEAM_ASSESSMENT}>Reteam Assessment</option>
                                                    <option value={IssueType.VAPT}>VAPT</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                                    Priority
                                                </label>
                                                <select
                                                    value={editForm.priority}
                                                    onChange={(e) => setEditForm({ ...editForm, priority: e.target.value as Priority })}
                                                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                >
                                                    <option value={Priority.LOW}>Low</option>
                                                    <option value={Priority.MEDIUM}>Medium</option>
                                                    <option value={Priority.HIGH}>High</option>
                                                    <option value={Priority.CRITICAL}>Critical</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                                Status
                                            </label>
                                            <select
                                                value={editForm.status}
                                                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as Status })}
                                                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            >
                                                <option value={Status.OPEN}>Open</option>
                                                <option value={Status.IN_PROGRESS}>In Progress</option>
                                                <option value={Status.RESOLVED}>Resolved</option>
                                                <option value={Status.CLOSED}>Closed</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                                Title
                                            </label>
                                            <input
                                                type="text"
                                                value={editForm.title}
                                                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Enter issue title"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                                Description
                                            </label>
                                            <textarea
                                                value={editForm.description}
                                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                                rows={4}
                                                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                placeholder="Describe the issue in detail"
                                                required
                                            />
                                        </div>

                                        <div className="flex gap-3 pt-4">
                                            <Button
                                                type="submit"
                                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
                                            >
                                                Update Issue
                                            </Button>
                                            <Button
                                                type="button"
                                                onClick={handleCancelEdit}
                                                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg"
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Issues List */}
                    <div className="bg-slate-800 rounded-lg border border-slate-700">
                        <div className="px-6 py-4 border-b border-slate-700">
                            <h2 className="text-lg font-semibold text-white">Your Security Issues</h2>
                        </div>

                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                <p className="mt-2 text-slate-400">Loading issues...</p>
                            </div>
                        ) : filteredIssues.length === 0 ? (
                            <div className="p-8 text-center">
                                <Shield className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                                <p className="text-slate-400">No issues found</p>
                                <p className="text-slate-500 text-sm">Create your first security issue to get started!</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-700">
                                {filteredIssues.map((issue) => (
                                    <div key={issue.id} className="p-6 hover:bg-slate-700/50 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-medium text-white">{issue.title}</h3>
                                                    <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(issue.status || 'OPEN')}`}>
                                                        {issue.status || 'OPEN'}
                                                    </span>
                                                    <span className={`px-2 py-1 text-xs font-medium rounded ${getPriorityColor(issue.priority || 'MEDIUM')}`}>
                                                        {issue.priority || 'MEDIUM'}
                                                    </span>
                                                </div>

                                                <p className="text-slate-300 mb-3">{issue.description}</p>

                                                <div className="flex items-center gap-4 text-sm text-slate-500">
                                                    <span>Type: {getIssueTypeLabel(issue.type)}</span>
                                                    <span>Created: {formatDateTime(issue.createdAt)}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 ml-4">
                                                <button
                                                    onClick={() => handleEditIssue(issue)}
                                                    className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                                                >
                                                    <Edit className="w-4 h-4 text-slate-400" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteIssue(issue.id)}
                                                    className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-400" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    )
}