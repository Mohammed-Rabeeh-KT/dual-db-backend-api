import { IProduct, IProductRepository } from '../../interfaces/product.interface';
import { SqlProductRepository } from '../sql/product.sql.repo';
import { MongoProductRepository } from '../mongo/product.mongo.repo';

export class DualSyncProductRepository implements IProductRepository {
    constructor(
        private readonly sqlRepo: SqlProductRepository,
        private readonly mongoRepo: MongoProductRepository
    ) { }

    async create(data: Omit<IProduct, 'id' | 'updatedAt'>): Promise<IProduct> {
        // 1. Write to SQL first (ACID Source of Truth)
        const created = await this.sqlRepo.create(data);

        // 2. Sync to MongoDB using the exact same UUID
        try {
            await this.mongoRepo.upsertWithId(created);
            await this.sqlRepo.markSyncStatus(created.id, 'SYNCED');
        } catch (error) {
            console.error(`Mongo sync failed for product ${created.id}:`, error);
            await this.sqlRepo.markSyncStatus(created.id, 'PENDING_SYNC');
        }

        return created;
    }

    async findAll(): Promise<IProduct[]> {
        // Read from MongoDB for fast document queries; fallback to SQL if needed
        try {
            const mongoProducts = await this.mongoRepo.findAll();
            if (mongoProducts.length > 0) return mongoProducts;
            return await this.sqlRepo.findAll();
        } catch {
            return await this.sqlRepo.findAll();
        }
    }

    async findById(id: string): Promise<IProduct | null> {
        try {
            const item = await this.mongoRepo.findById(id);
            return item ?? (await this.sqlRepo.findById(id));
        } catch {
            return await this.sqlRepo.findById(id);
        }
    }

    async update(id: string, data: Partial<Omit<IProduct, 'id'>>): Promise<IProduct | null> {
        const updated = await this.sqlRepo.update(id, data);
        if (!updated) return null;

        try {
            await this.mongoRepo.upsertWithId(updated);
            await this.sqlRepo.markSyncStatus(id, 'SYNCED');
        } catch {
            await this.sqlRepo.markSyncStatus(id, 'PENDING_SYNC');
        }

        return updated;
    }

    async delete(id: string): Promise<boolean> {
        const deleted = await this.sqlRepo.delete(id);
        if (deleted) {
            await this.mongoRepo.delete(id).catch((err) =>
                console.error(`Mongo delete sync failed for ${id}:`, err)
            );
        }
        return deleted;
    }

    async reconcileAll(): Promise<{ syncedCount: number }> {
        const allSqlProducts = await this.sqlRepo.findAll();
        for (const product of allSqlProducts) {
            await this.mongoRepo.upsertWithId(product);
            await this.sqlRepo.markSyncStatus(product.id, 'SYNCED');
        }
        return { syncedCount: allSqlProducts.length };
    }
}
