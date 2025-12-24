import { NextRequest, NextResponse } from 'next/server'
import { IssueService } from '../services/IssueService'
import { IssueValidator } from '../validators/IssueValidator'
import { RateLimiter } from '../utils/RateLimiter'
import { JWTUtils } from '../utils/JWTUtils'
import { AppError } from '../errors/AppError'
import { ApiResponse, IssueType } from '../types'

export class IssueHandler {
    private issueService: IssueService
    private rateLimiter: RateLimiter

    constructor() {
        this.issueService = new IssueService()
        this.rateLimiter = RateLimiter.getInstance()
    }

    public async createIssue(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`issue-create:${clientIP}`, 20, 15 * 60 * 1000) // 20 issues per 15 minutes

            const authHeader = request.headers.get('authorization')
            const token = JWTUtils.extractTokenFromHeader(authHeader)
            const payload = JWTUtils.verifyAccessToken(token)

            const body = await request.json()
            const validatedData = IssueValidator.validateCreateIssue(body)

            const issue = await this.issueService.createIssue(payload.userId, validatedData)

            const response: ApiResponse = {
                success: true,
                data: { issue },
                message: 'Issue created successfully'
            }

            const nextResponse = NextResponse.json(response, { status: 201 })

            // Add rate limit headers
            const rateLimitHeaders = this.rateLimiter.getRateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetTime, 20)
            Object.entries(rateLimitHeaders).forEach(([key, value]) => {
                nextResponse.headers.set(key, value)
            })

            return nextResponse
        } catch (error) {
            return this.handleError(error)
        }
    }

    public async getIssues(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`issues:${clientIP}`)

            const authHeader = request.headers.get('authorization')
            const token = JWTUtils.extractTokenFromHeader(authHeader)
            const payload = JWTUtils.verifyAccessToken(token)

            const url = new URL(request.url)
            const queryParams = Object.fromEntries(url.searchParams.entries())
            const validatedQuery = IssueValidator.validateQuery(queryParams)

            const { type, status, priority, page, limit } = validatedQuery

            const result = await this.issueService.getIssues(
                payload.userId,
                { type, status, priority },
                { page, limit }
            )

            const response: ApiResponse = {
                success: true,
                data: result,
                message: 'Issues retrieved successfully'
            }

            const nextResponse = NextResponse.json(response)

            // Add rate limit headers
            const rateLimitHeaders = this.rateLimiter.getRateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetTime)
            Object.entries(rateLimitHeaders).forEach(([key, value]) => {
                nextResponse.headers.set(key, value)
            })

            return nextResponse
        } catch (error) {
            return this.handleError(error)
        }
    }

    public async getIssueById(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`issue:${clientIP}`)

            const authHeader = request.headers.get('authorization')
            const token = JWTUtils.extractTokenFromHeader(authHeader)
            const payload = JWTUtils.verifyAccessToken(token)

            const issue = await this.issueService.getIssueById(params.id, payload.userId)

            const response: ApiResponse = {
                success: true,
                data: { issue },
                message: 'Issue retrieved successfully'
            }

            const nextResponse = NextResponse.json(response)

            // Add rate limit headers
            const rateLimitHeaders = this.rateLimiter.getRateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetTime)
            Object.entries(rateLimitHeaders).forEach(([key, value]) => {
                nextResponse.headers.set(key, value)
            })

            return nextResponse
        } catch (error) {
            return this.handleError(error)
        }
    }

    public async updateIssue(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`issue-update:${clientIP}`, 30, 15 * 60 * 1000) // 30 updates per 15 minutes

            const authHeader = request.headers.get('authorization')
            const token = JWTUtils.extractTokenFromHeader(authHeader)
            const payload = JWTUtils.verifyAccessToken(token)

            const body = await request.json()
            const validatedData = IssueValidator.validateUpdateIssue(body)

            const issue = await this.issueService.updateIssue(params.id, payload.userId, validatedData)

            const response: ApiResponse = {
                success: true,
                data: { issue },
                message: 'Issue updated successfully'
            }

            const nextResponse = NextResponse.json(response)

            // Add rate limit headers
            const rateLimitHeaders = this.rateLimiter.getRateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetTime, 30)
            Object.entries(rateLimitHeaders).forEach(([key, value]) => {
                nextResponse.headers.set(key, value)
            })

            return nextResponse
        } catch (error) {
            return this.handleError(error)
        }
    }

    public async deleteIssue(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`issue-delete:${clientIP}`, 10, 15 * 60 * 1000) // 10 deletes per 15 minutes

            const authHeader = request.headers.get('authorization')
            const token = JWTUtils.extractTokenFromHeader(authHeader)
            const payload = JWTUtils.verifyAccessToken(token)

            await this.issueService.deleteIssue(params.id, payload.userId)

            const response: ApiResponse = {
                success: true,
                message: 'Issue deleted successfully'
            }

            const nextResponse = NextResponse.json(response)

            // Add rate limit headers
            const rateLimitHeaders = this.rateLimiter.getRateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetTime, 10)
            Object.entries(rateLimitHeaders).forEach(([key, value]) => {
                nextResponse.headers.set(key, value)
            })

            return nextResponse
        } catch (error) {
            return this.handleError(error)
        }
    }

    private handleError(error: unknown): NextResponse {
        console.error('Issue handler error:', error)

        if (error instanceof AppError) {
            const response: ApiResponse = {
                success: false,
                error: error.message
            }
            return NextResponse.json(response, { status: error.statusCode })
        }

        const response: ApiResponse = {
            success: false,
            error: 'Internal server error'
        }
        return NextResponse.json(response, { status: 500 })
    }
}