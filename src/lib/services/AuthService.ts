import { UserRepository } from '../repositories/UserRepository'
import { EmailService } from './EmailService'
import { PasswordUtils } from '../utils/PasswordUtils'
import { JWTUtils } from '../utils/JWTUtils'
import { CreateUserData, LoginData, UpdateUserData, User, JWTPayload } from '../types'
import { AuthenticationError, ValidationError } from '../errors/AppError'

export class AuthService {
    private userRepository: UserRepository
    private emailService: EmailService

    constructor() {
        this.userRepository = new UserRepository()
        this.emailService = new EmailService()
    }

    public async register(userData: CreateUserData): Promise<{ user: User; accessToken: string; refreshToken: string }> {
        // Check if user already exists
        const existingUser = await this.userRepository.findByEmail(userData.email)
        if (existingUser) {
            throw new ValidationError('User with this email already exists')
        }

        // Validate password strength
        const passwordValidation = PasswordUtils.validatePasswordStrength(userData.password)
        if (!passwordValidation.isValid) {
            throw new ValidationError(passwordValidation.message!)
        }

        // Hash password
        const hashedPassword = await PasswordUtils.hashPassword(userData.password)

        // Create user
        const user = await this.userRepository.create({
            ...userData,
            password: hashedPassword
        })

        // Generate tokens
        const payload: JWTPayload = { userId: user.id, email: user.email }
        const accessToken = JWTUtils.generateAccessToken(payload)
        const refreshToken = JWTUtils.generateRefreshToken(payload)

        // Send welcome email
        try {
            await this.emailService.sendWelcomeEmail(user.email, user.name)
        } catch (error) {
            console.error('Failed to send welcome email:', error)
            // Don't fail registration if email fails
        }

        return { user, accessToken, refreshToken }
    }

    public async login(loginData: LoginData): Promise<{ user: User; accessToken: string; refreshToken: string }> {
        // Find user with password
        const userWithPassword = await this.userRepository.findByEmailWithPassword(loginData.email)
        if (!userWithPassword) {
            throw new AuthenticationError('Invalid email or password')
        }

        // Verify password
        const isPasswordValid = await PasswordUtils.comparePassword(loginData.password, userWithPassword.password)
        if (!isPasswordValid) {
            throw new AuthenticationError('Invalid email or password')
        }

        // Remove password from user object
        const { password, ...user } = userWithPassword

        // Generate tokens
        const payload: JWTPayload = { userId: user.id, email: user.email }
        const accessToken = JWTUtils.generateAccessToken(payload)
        const refreshToken = JWTUtils.generateRefreshToken(payload)

        return { user, accessToken, refreshToken }
    }

    public async getCurrentUser(userId: string): Promise<User> {
        const user = await this.userRepository.findById(userId)
        if (!user) {
            throw new AuthenticationError('User not found')
        }
        return user
    }

    public async updateProfile(userId: string, updateData: UpdateUserData): Promise<User> {
        // If email is being updated, check if it's already taken
        if (updateData.email) {
            const existingUser = await this.userRepository.findByEmail(updateData.email)
            if (existingUser && existingUser.id !== userId) {
                throw new ValidationError('Email is already taken')
            }
        }

        const user = await this.userRepository.update(userId, updateData)

        // Send notification email if profile was updated
        try {
            await this.emailService.sendProfileUpdateEmail(user.email, user.name)
        } catch (error) {
            console.error('Failed to send profile update email:', error)
            // Don't fail update if email fails
        }

        return user
    }

    public async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
        const payload = JWTUtils.verifyRefreshToken(refreshToken)

        // Verify user still exists
        const user = await this.userRepository.findById(payload.userId)
        if (!user) {
            throw new AuthenticationError('User not found')
        }

        // Generate new tokens
        const newPayload: JWTPayload = { userId: user.id, email: user.email }
        const newAccessToken = JWTUtils.generateAccessToken(newPayload)
        const newRefreshToken = JWTUtils.generateRefreshToken(newPayload)

        return { accessToken: newAccessToken, refreshToken: newRefreshToken }
    }
}