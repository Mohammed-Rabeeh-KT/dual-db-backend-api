import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { IUserRepository, UserRole } from '../interfaces/user.interface';

export class AuthService {
    constructor(private readonly userRepo: IUserRepository) { }

    async register(name: string, email: string, password: string, role: UserRole = 'USER') {
        const existing = await this.userRepo.findByEmail(email);
        if (existing) {
            const err: any = new Error('User with this email already exists');
            err.statusCode = 409;
            throw err;
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await this.userRepo.create({
            name,
            email,
            passwordHash,
            role: role === 'ADMIN' ? 'ADMIN' : 'USER',
        });

        const token = this.generateToken(user.id, user.email, user.role);
        return {
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
            token,
        };
    }

    async login(email: string, password: string) {
        const user = await this.userRepo.findByEmail(email);
        if (!user) {
            const err: any = new Error('Invalid email or password');
            err.statusCode = 401;
            throw err;
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            const err: any = new Error('Invalid email or password');
            err.statusCode = 401;
            throw err;
        }

        const token = this.generateToken(user.id, user.email, user.role);
        return {
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
            token,
        };
    }

    async getAllUsers() {
        return this.userRepo.findAll();
    }

    private generateToken(userId: string, email: string, role: UserRole): string {
        return jwt.sign({ userId, email, role }, process.env.JWT_SECRET as string, {
            expiresIn: '1d',
        });
    }
}
