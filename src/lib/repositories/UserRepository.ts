import { prisma } from '../database'
import { User, CreateUserData, UpdateUserData } from '../types'
import { NotFoundError } from '../errors/AppError'

export class UserRepository {
    public async create(userData: CreateUserData): Promise<User> {
        const user = await prisma.user.create({
            data: userData,
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
                updatedAt: true
            }
        })
        return user
    }

    public async findById(id: string): Promise<User | null> {
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
                updatedAt: true
            }
        })
        return user
    }

    public async findByEmail(email: string): Promise<User | null> {
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
                updatedAt: true
            }
        })
        return user
    }

    public async findByEmailWithPassword(email: string): Promise<(User & { password: string }) | null> {
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                name: true,
                password: true,
                createdAt: true,
                updatedAt: true
            }
        })
        return user
    }

    public async update(id: string, userData: UpdateUserData): Promise<User> {
        try {
            const user = await prisma.user.update({
                where: { id },
                data: userData,
                select: {
                    id: true,
                    email: true,
                    name: true,
                    createdAt: true,
                    updatedAt: true
                }
            })
            return user
        } catch (error: any) {
            if (error.code === 'P2025') {
                throw new NotFoundError('User not found')
            }
            throw error
        }
    }

    public async delete(id: string): Promise<void> {
        try {
            await prisma.user.delete({
                where: { id }
            })
        } catch (error: any) {
            if (error.code === 'P2025') {
                throw new NotFoundError('User not found')
            }
            throw error
        }
    }

    public async exists(email: string): Promise<boolean> {
        const user = await prisma.user.findUnique({
            where: { email },
            select: { id: true }
        })
        return !!user
    }
}