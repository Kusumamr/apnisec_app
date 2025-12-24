import { z } from 'zod'
import { ValidationError } from '../errors/AppError'
import { IssueType, Priority, Status } from '../types'

export class IssueValidator {
    private static createIssueSchema = z.object({
        type: z.nativeEnum(IssueType, { errorMap: () => ({ message: 'Invalid issue type' }) }),
        title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title must be less than 200 characters'),
        description: z.string().min(10, 'Description must be at least 10 characters').max(2000, 'Description must be less than 2000 characters'),
        priority: z.nativeEnum(Priority).optional(),
        status: z.nativeEnum(Status).optional()
    })

    private static updateIssueSchema = z.object({
        type: z.nativeEnum(IssueType).optional(),
        title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title must be less than 200 characters').optional(),
        description: z.string().min(10, 'Description must be at least 10 characters').max(2000, 'Description must be less than 2000 characters').optional(),
        priority: z.nativeEnum(Priority).optional(),
        status: z.nativeEnum(Status).optional()
    })

    private static querySchema = z.object({
        type: z.nativeEnum(IssueType).optional(),
        status: z.nativeEnum(Status).optional(),
        priority: z.nativeEnum(Priority).optional(),
        page: z.string().transform(val => parseInt(val) || 1).optional(),
        limit: z.string().transform(val => Math.min(parseInt(val) || 10, 50)).optional()
    })

    public static validateCreateIssue(data: any) {
        try {
            return this.createIssueSchema.parse(data)
        } catch (error) {
            if (error instanceof z.ZodError) {
                throw new ValidationError(error.errors[0].message)
            }
            throw error
        }
    }

    public static validateUpdateIssue(data: any) {
        try {
            return this.updateIssueSchema.parse(data)
        } catch (error) {
            if (error instanceof z.ZodError) {
                throw new ValidationError(error.errors[0].message)
            }
            throw error
        }
    }

    public static validateQuery(query: any) {
        try {
            return this.querySchema.parse(query)
        } catch (error) {
            if (error instanceof z.ZodError) {
                throw new ValidationError(error.errors[0].message)
            }
            throw error
        }
    }
}