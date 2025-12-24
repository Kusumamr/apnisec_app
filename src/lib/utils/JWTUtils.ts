import jwt from 'jsonwebtoken'
import { JWTPayload } from '../types'
import { AuthenticationError } from '../errors/AppError'

export class JWTUtils {
    private static readonly JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret'
    private static readonly JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret'
    private static readonly ACCESS_TOKEN_EXPIRY = '1h'
    private static readonly REFRESH_TOKEN_EXPIRY = '7d'

    public static generateAccessToken(payload: JWTPayload): string {
        return jwt.sign(payload, this.JWT_SECRET, {
            expiresIn: this.ACCESS_TOKEN_EXPIRY,
            issuer: 'apnisec-app'
        })
    }

    public static generateRefreshToken(payload: JWTPayload): string {
        return jwt.sign(payload, this.JWT_REFRESH_SECRET, {
            expiresIn: this.REFRESH_TOKEN_EXPIRY,
            issuer: 'apnisec-app'
        })
    }

    public static verifyAccessToken(token: string): JWTPayload {
        try {
            const decoded = jwt.verify(token, this.JWT_SECRET) as any
            return {
                userId: decoded.userId,
                email: decoded.email
            }
        } catch (error) {
            throw new AuthenticationError('Invalid or expired access token')
        }
    }

    public static verifyRefreshToken(token: string): JWTPayload {
        try {
            const decoded = jwt.verify(token, this.JWT_REFRESH_SECRET) as any
            return {
                userId: decoded.userId,
                email: decoded.email
            }
        } catch (error) {
            throw new AuthenticationError('Invalid or expired refresh token')
        }
    }

    public static extractTokenFromHeader(authHeader: string | null): string {
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AuthenticationError('Missing or invalid authorization header')
        }
        return authHeader.substring(7)
    }
}