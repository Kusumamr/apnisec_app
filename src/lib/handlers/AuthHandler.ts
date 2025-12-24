import { NextRequest, NextResponse } from 'next/server'
import { AuthService } from '../services/AuthService'
import { AuthValidator } from '../validators/AuthValidator'
import { RateLimiter } from '../utils/RateLimiter'
import { JWTUtils } from '../utils/JWTUtils'
import { AppError } from '../errors/AppError'
import { ApiResponse } from '../types'

export class AuthHandler {
    private authService: AuthService
    private rateLimiter: RateLimiter

    constructor() {
        this.authService = new AuthService()
        this.rateLimiter = RateLimiter.getInstance()
    }

    public async register(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`register:${clientIP}`, 5, 15 * 60 * 1000) // 5 requests per 15 minutes

            const body = await request.json()
            const validatedData = AuthValidator.validateRegister(body)

            const result = await this.authService.register(validatedData)

            const response: ApiResponse = {
                success: true,
                data: {
                    user: result.user,
                    accessToken: result.accessToken,
                    refreshToken: result.refreshToken
                },
                message: 'User registered successfully'
            }

            const nextResponse = NextResponse.json(response, { status: 201 })

            // Add rate limit headers
            const rateLimitHeaders = this.rateLimiter.getRateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetTime, 5)
            Object.entries(rateLimitHeaders).forEach(([key, value]) => {
                nextResponse.headers.set(key, value)
            })

            return nextResponse
        } catch (error) {
            return this.handleError(error)
        }
    }

    public async login(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`login:${clientIP}`, 10, 15 * 60 * 1000) // 10 requests per 15 minutes

            const body = await request.json()
            const validatedData = AuthValidator.validateLogin(body)

            const result = await this.authService.login(validatedData)

            const response: ApiResponse = {
                success: true,
                data: {
                    user: result.user,
                    accessToken: result.accessToken,
                    refreshToken: result.refreshToken
                },
                message: 'Login successful'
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

    public async getCurrentUser(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`auth:${clientIP}`)

            const authHeader = request.headers.get('authorization')
            const token = JWTUtils.extractTokenFromHeader(authHeader)
            const payload = JWTUtils.verifyAccessToken(token)

            const user = await this.authService.getCurrentUser(payload.userId)

            const response: ApiResponse = {
                success: true,
                data: { user },
                message: 'User retrieved successfully'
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

    public async logout(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`logout:${clientIP}`)

            // For now, logout is handled client-side by removing tokens
            // In a production app, you might want to maintain a blacklist of tokens

            const response: ApiResponse = {
                success: true,
                message: 'Logout successful'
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

    public async refreshToken(request: NextRequest): Promise<NextResponse> {
        try {
            // Rate limiting
            const clientIP = request.ip || 'unknown'
            const rateLimitResult = await this.rateLimiter.enforceRateLimit(`refresh:${clientIP}`, 20, 15 * 60 * 1000) // 20 requests per 15 minutes

            const body = await request.json()
            const { refreshToken } = body

            if (!refreshToken) {
                throw new AppError('Refresh token is required', 400)
            }

            const result = await this.authService.refreshToken(refreshToken)

            const response: ApiResponse = {
                success: true,
                data: result,
                message: 'Token refreshed successfully'
            }

            const nextResponse = NextResponse.json(response)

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

    private handleError(error: unknown): NextResponse {
        console.error('Auth handler error:', error)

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