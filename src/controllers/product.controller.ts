import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service';

export class ProductController {
    constructor(private readonly productService: ProductService) { }

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { name, description, price, stock } = req.body;
            if (!name || price === undefined) {
                res.status(400).json({ message: 'Name and price are required' });
                return;
            }
            const product = await this.productService.createProduct({
                name,
                description: description ?? '',
                price: Number(price),
                stock: Number(stock ?? 0),
            });
            res.status(201).json(product);
        } catch (err) {
            next(err);
        }
    };

    getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const products = await this.productService.getAllProducts();
            res.status(200).json(products);
        } catch (err) {
            next(err);
        }
    };

    getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const product = await this.productService.getProductById(String(req.params.id));
            res.status(200).json(product);
        } catch (err) {
            next(err);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const product = await this.productService.updateProduct(
                String(req.params.id),
                req.body
            );
            res.status(200).json(product);
        } catch (err) {
            next(err);
        }
    };

    delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.productService.deleteProduct(String(req.params.id));
            res.status(200).json({ message: 'Product deleted from both SQL and MongoDB' });
        } catch (err) {
            next(err);
        }
    };

    reconcile = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.productService.reconcileDatabases();
            res.status(200).json({
                message: 'SQL to MongoDB reconciliation complete',
                ...result,
            });
        } catch (err) {
            next(err);
        }
    };
}
