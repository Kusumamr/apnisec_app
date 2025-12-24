import { RateLimitError } from '../errors/AppError'
import { RateLimitInfo } from '../types'

export class RateLimiter {
    private static instance: RateLimiter
    private store: Map<string, RateLimitInfo> = new Map()
    private readonly defaultLimit: number = 100
    private readonly defaultWindow: number = 15 * 60 * 1000 // 15 minutes

    private constructor() { }

    public static getInstance(): RateLimiter {
        if (!RateLimiter.instance) {
            RateLimiter.instance = new RateLimiter()
        }
        return RateLimiter.instance
    }

    public async checkRateLimit(
        identifier: string,
        limit: number = this.defaultLimit,
        windowMs: number = this.defaultWindow
    ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
        const now = Date.now()
        const key = `${identifier}:${Math.floor(now / windowMs)}`

        let rateLimitInfo = this.store.get(key)

        if (!rateLimitInfo) {
            rateLimitInfo = {
                count: 0,
                resetTime: now + windowMs
            }
        }

        // Clean up expired entries
        this.cleanup()

        if (rateLimitInfo.count >= limit) {
            return {
                allowed: false,
                remaining: 0,
                resetTime: rateLimitInfo.resetTime
            }
        }

        rateLimitInfo.count++
        this.store.set(key, rateLimitInfo)

        return {
            allowed: true,
            remaining: limit - rateLimitInfo.count,
            resetTime: rateLimitInfo.resetTime
        }
    }

    public async enforceRateLimit(
        identifier: string,
        limit: number = this.defaultLimit,
        windowMs: number = this.defaultWindow
    ): Promise<{ remaining: number; resetTime: number }> {
        const result = await this.checkRateLimit(identifier, limit, windowMs)

        if (!result.allowed) {
            throw new RateLimitError(`Rate limit exceeded. Try again after ${new Date(result.resetTime).toISOString()}`)
        }

        return {
            remaining: result.remaining,
            resetTime: result.resetTime
        }
    }

    private cleanup(): void {
        const now = Date.now()
        for (const [key, info] of this.store.entries()) {
            if (now > info.resetTime) {
                this.store.delete(key)
            }
        }
    }

    public getRateLimitHeaders(remaining: number, resetTime: number, limit: number = this.defaultLimit) {
        return {
            'X-RateLimit-Limit': limit.toString(),
            'X-RateLimit-Remaining': remaining.toString(),
            'X-RateLimit-Reset': Math.ceil(resetTime / 1000).toString()
        }
    }
}