import { prisma } from '../database'
import { Issue, CreateIssueData, UpdateIssueData, IssueType, Status, Priority } from '../types'
import { NotFoundError } from '../errors/AppError'

export interface IssueFilters {
    type?: IssueType
    status?: Status
    priority?: Priority
    userId: string
}

export interface PaginationOptions {
    page?: number
    limit?: number
}

export class IssueRepository {
    public async create(issueData: CreateIssueData & { userId: string }): Promise<Issue> {
        const issue = await prisma.issue.create({
            data: issueData
        })
        return issue
    }

    public async findById(id: string, userId: string): Promise<Issue | null> {
        const issue = await prisma.issue.findFirst({
            where: {
                id,
                userId
            }
        })
        return issue
    }

    public async findAll(
        filters: IssueFilters,
        pagination: PaginationOptions = {}
    ): Promise<{ issues: Issue[]; total: number }> {
        const { page = 1, limit = 10 } = pagination
        const skip = (page - 1) * limit

        const where = {
            userId: filters.userId,
            ...(filters.type && { type: filters.type }),
            ...(filters.status && { status: filters.status }),
            ...(filters.priority && { priority: filters.priority })
        }

        const [issues, total] = await Promise.all([
            prisma.issue.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma.issue.count({ where })
        ])

        return { issues, total }
    }

    public async update(id: string, userId: string, issueData: UpdateIssueData): Promise<Issue> {
        try {
            const issue = await prisma.issue.update({
                where: {
                    id,
                    userId
                },
                data: issueData
            })
            return issue
        } catch (error: any) {
            if (error.code === 'P2025') {
                throw new NotFoundError('Issue not found')
            }
            throw error
        }
    }

    public async delete(id: string, userId: string): Promise<void> {
        try {
            await prisma.issue.delete({
                where: {
                    id,
                    userId
                }
            })
        } catch (error: any) {
            if (error.code === 'P2025') {
                throw new NotFoundError('Issue not found')
            }
            throw error
        }
    }

    public async countByUser(userId: string): Promise<number> {
        return prisma.issue.count({
            where: { userId }
        })
    }

    public async findByType(type: IssueType, userId: string): Promise<Issue[]> {
        return prisma.issue.findMany({
            where: {
                type,
                userId
            },
            orderBy: { createdAt: 'desc' }
        })
    }
}