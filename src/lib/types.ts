export interface User {
    id: string
    email: string
    name: string
    createdAt: Date
    updatedAt: Date
}

export interface CreateUserData {
    email: string
    name: string
    password: string
}

export interface LoginData {
    email: string
    password: string
}

export interface UpdateUserData {
    name?: string
    email?: string
}

export interface Issue {
    id: string
    type: IssueType
    title: string
    description: string
    priority?: Priority
    status?: Status
    userId: string
    createdAt: Date
    updatedAt: Date
}

export interface CreateIssueData {
    type: IssueType
    title: string
    description: string
    priority?: Priority
    status?: Status
}

export interface UpdateIssueData {
    type?: IssueType
    title?: string
    description?: string
    priority?: Priority
    status?: Status
}

export enum IssueType {
    CLOUD_SECURITY = 'CLOUD_SECURITY',
    RETEAM_ASSESSMENT = 'RETEAM_ASSESSMENT',
    VAPT = 'VAPT'
}

export enum Priority {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    CRITICAL = 'CRITICAL'
}

export enum Status {
    OPEN = 'OPEN',
    IN_PROGRESS = 'IN_PROGRESS',
    RESOLVED = 'RESOLVED',
    CLOSED = 'CLOSED'
}

export interface JWTPayload {
    userId: string
    email: string
}

export interface RateLimitInfo {
    count: number
    resetTime: number
}

export interface ApiResponse<T = any> {
    success: boolean
    data?: T
    message?: string
    error?: string
}