import { NextRequest, NextResponse } from 'next/server'
import { AuthService } from '../services/AuthService'
import { AuthValidator } from '../validators/AuthValidator'
import { RateLimiter } from '../utils/RateLimiter'
import { JWTUtils } from '../utils/JWTUtils'
import { AppError } from '../errors/AppError'
import { ApiResponse } from '../types'

export class UserHandler {
    private authService: AuthService
    private rateLimiter: RateLimiter

    constructor() {
        this.authService = new AuthService()
        this.rateLimiter = RateLimiter.getInstance()
    }

    public async getProfile(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`profile:${clientIP}`)

            const authHeader = request.headers.get('authorization')
            const token = JWTUtils.extractTokenFromHeader(authHeader)
            const payload = JWTUtils.verifyAccessToken(token)

            const user = await this.authService.getCurrentUser(payload.userId)

            const response: ApiResponse = {
                success: true,
                data: { user },
                message: 'Profile retrieved successfully'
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

    public async updateProfile(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`profile-update:${clientIP}`, 10, 15 * 60 * 1000) // 10 updates per 15 minutes

            const authHeader = request.headers.get('authorization')
            const token = JWTUtils.extractTokenFromHeader(authHeader)
            const payload = JWTUtils.verifyAccessToken(token)

            const body = await request.json()
            const validatedData = AuthValidator.validateUpdateProfile(body)

            const user = await this.authService.updateProfile(payload.userId, validatedData)

            const response: ApiResponse = {
                success: true,
                data: { user },
                message: 'Profile updated successfully'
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
        console.error('User handler error:', error)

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