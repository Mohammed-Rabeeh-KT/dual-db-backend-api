import { Router } from 'express';
import { SqlUserRepository } from '../repositories/sql/user.sql.repo';
import { MongoUserRepository } from '../repositories/mongo/user.mongo.repo';
import { DualSyncUserRepository } from '../repositories/sync/user.sync.repo';
import { AuthService } from '../services/auth.service';
import { AuthController } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

const userSyncRepo = new DualSyncUserRepository(
    new SqlUserRepository(),
    new MongoUserRepository()
);
const authService = new AuthService(userSyncRepo);
const authController = new AuthController(authService);

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a new User or Admin
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: "Admin User" }
 *               email: { type: string, example: "admin@example.com" }
 *               password: { type: string, example: "Password123!" }
 *               role: { type: string, enum: [USER, ADMIN], example: "ADMIN" }
 *     responses:
 *       201:
 *         description: User registered and JWT token returned
 */
router.post('/register', authController.register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Login and receive a JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: "admin@example.com" }
 *               password: { type: string, example: "Password123!" }
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', authController.login);

/**
 * @openapi
 * /api/auth/users:
 *   get:
 *     summary: List all users (Admin only)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of registered users
 *       403:
 *         description: Forbidden (Admin role required)
 */
router.get('/users', authenticate, authorize('ADMIN'), authController.getAllUsers);

export default router;
