import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

export class AuthController {
    constructor(private readonly authService: AuthService) { }

    register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { name, email, password, role } = req.body;
            if (!name || !email || !password) {
                res.status(400).json({ message: 'Name, email, and password are required' });
                return;
            }
            const result = await this.authService.register(name, email, password, role);
            res.status(201).json(result);
        } catch (err) {
            next(err);
        }
    };

    login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                res.status(400).json({ message: 'Email and password are required' });
                return;
            }
            const result = await this.authService.login(email, password);
            res.status(200).json(result);
        } catch (err) {
            next(err);
        }
    };

    getAllUsers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const users = await this.authService.getAllUsers();
            res.status(200).json(users);
        } catch (err) {
            next(err);
        }
    };
}
