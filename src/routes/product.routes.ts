import { Router } from 'express';
import { SqlProductRepository } from '../repositories/sql/product.sql.repo';
import { MongoProductRepository } from '../repositories/mongo/product.mongo.repo';
import { DualSyncProductRepository } from '../repositories/sync/product.sync.repo';
import { ProductService } from '../services/product.service';
import { ProductController } from '../controllers/product.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

const syncRepo = new DualSyncProductRepository(
    new SqlProductRepository(),
    new MongoProductRepository()
);
const productService = new ProductService(syncRepo);
const productController = new ProductController(productService);

/**
 * @openapi
 * /api/products:
 *   get:
 *     summary: Get all products (User & Admin)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of products synced across MongoDB and PostgreSQL
 */
router.get('/', authenticate, authorize('USER', 'ADMIN'), productController.getAll);

/**
 * @openapi
 * /api/products/{id}:
 *   get:
 *     summary: Get a single product by ID (User & Admin)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product details
 */
router.get('/:id', authenticate, authorize('USER', 'ADMIN'), productController.getById);

/**
 * @openapi
 * /api/products:
 *   post:
 *     summary: Create a product in SQL and sync to MongoDB (Admin only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, price]
 *             properties:
 *               name: { type: string, example: "Mechanical Keyboard" }
 *               description: { type: string, example: "Wireless tactile switches" }
 *               price: { type: number, example: 99.99 }
 *               stock: { type: integer, example: 25 }
 *     responses:
 *       201:
 *         description: Product created and synced
 *       403:
 *         description: Forbidden (Admin role required)
 */
router.post('/', authenticate, authorize('ADMIN'), productController.create);

/**
 * @openapi
 * /api/products/{id}:
 *   put:
 *     summary: Update a product in SQL and sync to MongoDB (Admin only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               stock: { type: integer }
 *     responses:
 *       200:
 *         description: Product updated
 */
router.put('/:id', authenticate, authorize('ADMIN'), productController.update);

/**
 * @openapi
 * /api/products/{id}:
 *   delete:
 *     summary: Delete a product from both SQL and MongoDB (Admin only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product deleted
 */
router.delete('/:id', authenticate, authorize('ADMIN'), productController.delete);

/**
 * @openapi
 * /api/products/sync/reconcile:
 *   post:
 *     summary: Force resync all SQL records to MongoDB (Admin only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reconciliation complete
 */
router.post('/sync/reconcile', authenticate, authorize('ADMIN'), productController.reconcile);

export default router;
