import { z } from 'zod'
import { ValidationError } from '../errors/AppError'

export class AuthValidator {
    private static registerSchema = z.object({
        name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must be less than 50 characters'),
        email: z.string().email('Invalid email format'),
        password: z.string().min(8, 'Password must be at least 8 characters').max(100, 'Password must be less than 100 characters')
    })

    private static loginSchema = z.object({
        email: z.string().email('Invalid email format'),
        password: z.string().min(1, 'Password is required')
    })

    private static updateProfileSchema = z.object({
        name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name must be less than 50 characters').optional(),
        email: z.string().email('Invalid email format').optional()
    })

    public static validateRegister(data: any) {
        try {
            return this.registerSchema.parse(data)
        } catch (error) {
            if (error instanceof z.ZodError) {
                throw new ValidationError(error.issues[0].message)
            }
            throw error
        }
    }

    public static validateLogin(data: any) {
        try {
            return this.loginSchema.parse(data)
        } catch (error) {
            if (error instanceof z.ZodError) {
                throw new ValidationError(error.issues[0].message)
            }
            throw error
        }
    }

    public static validateUpdateProfile(data: any) {
        try {
            return this.updateProfileSchema.parse(data)
        } catch (error) {
            if (error instanceof z.ZodError) {
                throw new ValidationError(error.issues[0].message)
            }
            throw error
        }
    }
}