import bcrypt from 'bcryptjs'

export class PasswordUtils {
    private static readonly SALT_ROUNDS = 12

    public static async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, this.SALT_ROUNDS)
    }

    public static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
        return bcrypt.compare(password, hashedPassword)
    }

    public static validatePasswordStrength(password: string): { isValid: boolean; message?: string } {
        if (password.length < 8) {
            return { isValid: false, message: 'Password must be at least 8 characters long' }
        }

        if (!/(?=.*[a-z])/.test(password)) {
            return { isValid: false, message: 'Password must contain at least one lowercase letter' }
        }

        if (!/(?=.*[A-Z])/.test(password)) {
            return { isValid: false, message: 'Password must contain at least one uppercase letter' }
        }

        if (!/(?=.*\d)/.test(password)) {
            return { isValid: false, message: 'Password must contain at least one number' }
        }

        return { isValid: true }
    }
}