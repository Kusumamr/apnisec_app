import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })
}

export function formatDateTime(date: Date | string): string {
    return new Date(date).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

export function getIssueTypeLabel(type: string): string {
    switch (type) {
        case 'CLOUD_SECURITY':
            return 'Cloud Security'
        case 'RETEAM_ASSESSMENT':
            return 'Reteam Assessment'
        case 'VAPT':
            return 'VAPT'
        default:
            return type
    }
}

export function getStatusColor(status: string): string {
    switch (status) {
        case 'OPEN':
            return 'bg-blue-100 text-blue-800'
        case 'IN_PROGRESS':
            return 'bg-yellow-100 text-yellow-800'
        case 'RESOLVED':
            return 'bg-green-100 text-green-800'
        case 'CLOSED':
            return 'bg-gray-100 text-gray-800'
        default:
            return 'bg-gray-100 text-gray-800'
    }
}

export function getPriorityColor(priority: string): string {
    switch (priority) {
        case 'LOW':
            return 'bg-green-100 text-green-800'
        case 'MEDIUM':
            return 'bg-yellow-100 text-yellow-800'
        case 'HIGH':
            return 'bg-orange-100 text-orange-800'
        case 'CRITICAL':
            return 'bg-red-100 text-red-800'
        default:
            return 'bg-gray-100 text-gray-800'
    }
}