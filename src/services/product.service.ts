import { IProduct } from '../interfaces/product.interface';
import { DualSyncProductRepository } from '../repositories/sync/product.sync.repo';

export class ProductService {
    constructor(private readonly productRepo: DualSyncProductRepository) { }

    async createProduct(data: Omit<IProduct, 'id' | 'updatedAt'>): Promise<IProduct> {
        if (data.price < 0) {
            const err: any = new Error('Price cannot be negative');
            err.statusCode = 400;
            throw err;
        }
        return this.productRepo.create(data);
    }

    async getAllProducts(): Promise<IProduct[]> {
        return this.productRepo.findAll();
    }

    async getProductById(id: string): Promise<IProduct> {
        const product = await this.productRepo.findById(id);
        if (!product) {
            const err: any = new Error('Product not found');
            err.statusCode = 404;
            throw err;
        }
        return product;
    }

    async updateProduct(
        id: string,
        data: Partial<Omit<IProduct, 'id'>>
    ): Promise<IProduct> {
        const updated = await this.productRepo.update(id, data);
        if (!updated) {
            const err: any = new Error('Product not found');
            err.statusCode = 404;
            throw err;
        }
        return updated;
    }

    async deleteProduct(id: string): Promise<void> {
        const deleted = await this.productRepo.delete(id);
        if (!deleted) {
            const err: any = new Error('Product not found');
            err.statusCode = 404;
            throw err;
        }
    }

    async reconcileDatabases(): Promise<{ syncedCount: number }> {
        return this.productRepo.reconcileAll();
    }
}
