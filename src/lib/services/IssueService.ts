import { IssueRepository, IssueFilters, PaginationOptions } from '../repositories/IssueRepository'
import { EmailService } from './EmailService'
import { UserRepository } from '../repositories/UserRepository'
import { Issue, CreateIssueData, UpdateIssueData, IssueType } from '../types'
import { NotFoundError } from '../errors/AppError'

export class IssueService {
    private issueRepository: IssueRepository
    private emailService: EmailService
    private userRepository: UserRepository

    constructor() {
        this.issueRepository = new IssueRepository()
        this.emailService = new EmailService()
        this.userRepository = new UserRepository()
    }

    public async createIssue(userId: string, issueData: CreateIssueData): Promise<Issue> {
        const issue = await this.issueRepository.create({
            ...issueData,
            userId
        })

        // Get user info for email
        const user = await this.userRepository.findById(userId)
        if (user) {
            // Send notification email
            try {
                await this.emailService.sendIssueCreatedEmail(
                    user.email,
                    user.name,
                    issue.type,
                    issue.title,
                    issue.description
                )
            } catch (error) {
                console.error('Failed to send issue creation email:', error)
                // Don't fail issue creation if email fails
            }
        }

        return issue
    }

    public async getIssues(
        userId: string,
        filters: Omit<IssueFilters, 'userId'> = {},
        pagination: PaginationOptions = {}
    ): Promise<{ issues: Issue[]; total: number; page: number; totalPages: number }> {
        const { page = 1, limit = 10 } = pagination

        const result = await this.issueRepository.findAll(
            { ...filters, userId },
            { page, limit }
        )

        return {
            ...result,
            page,
            totalPages: Math.ceil(result.total / limit)
        }
    }

    public async getIssueById(id: string, userId: string): Promise<Issue> {
        const issue = await this.issueRepository.findById(id, userId)
        if (!issue) {
            throw new NotFoundError('Issue not found')
        }
        return issue
    }

    public async updateIssue(id: string, userId: string, updateData: UpdateIssueData): Promise<Issue> {
        const issue = await this.issueRepository.update(id, userId, updateData)
        return issue
    }

    public async deleteIssue(id: string, userId: string): Promise<void> {
        await this.issueRepository.delete(id, userId)
    }

    public async getIssuesByType(type: IssueType, userId: string): Promise<Issue[]> {
        return this.issueRepository.findByType(type, userId)
    }

    public async getUserIssueStats(userId: string): Promise<{
        total: number
        byType: Record<IssueType, number>
        byStatus: Record<string, number>
    }> {
        const issues = await this.issueRepository.findAll({ userId })

        const stats = {
            total: issues.total,
            byType: {
                [IssueType.CLOUD_SECURITY]: 0,
                [IssueType.RETEAM_ASSESSMENT]: 0,
                [IssueType.VAPT]: 0
            },
            byStatus: {} as Record<string, number>
        }

        issues.issues.forEach(issue => {
            stats.byType[issue.type]++
            stats.byStatus[issue.status || 'OPEN'] = (stats.byStatus[issue.status || 'OPEN'] || 0) + 1
        })

        return stats
    }
}