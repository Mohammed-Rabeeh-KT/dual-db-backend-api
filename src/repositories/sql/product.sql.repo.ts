import { pgPool } from '../../config/postgres';
import { IProduct, IProductRepository } from '../../interfaces/product.interface';

export class SqlProductRepository implements IProductRepository {
    async create(data: Omit<IProduct, 'id' | 'updatedAt'>): Promise<IProduct> {
        const res = await pgPool.query(
            `INSERT INTO products (name, description, price, stock)
       VALUES ($1, $2, $3, $4) RETURNING *`,
            [data.name, data.description, data.price, data.stock]
        );
        return this.mapRow(res.rows[0]);
    }

    async findAll(): Promise<IProduct[]> {
        const res = await pgPool.query(`SELECT * FROM products ORDER BY updated_at DESC`);
        return res.rows.map(this.mapRow);
    }

    async findById(id: string): Promise<IProduct | null> {
        const res = await pgPool.query(`SELECT * FROM products WHERE id = $1`, [id]);
        return res.rows[0] ? this.mapRow(res.rows[0]) : null;
    }

    async update(id: string, data: Partial<Omit<IProduct, 'id'>>): Promise<IProduct | null> {
        const res = await pgPool.query(
            `UPDATE products
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           stock = COALESCE($4, stock),
           updated_at = NOW()
       WHERE id = $5 RETURNING *`,
            [data.name ?? null, data.description ?? null, data.price ?? null, data.stock ?? null, id]
        );
        return res.rows[0] ? this.mapRow(res.rows[0]) : null;
    }

    async delete(id: string): Promise<boolean> {
        const res = await pgPool.query(`DELETE FROM products WHERE id = $1`, [id]);
        return (res.rowCount ?? 0) > 0;
    }

    async markSyncStatus(id: string, status: 'SYNCED' | 'PENDING_SYNC'): Promise<void> {
        await pgPool.query(`UPDATE products SET sync_status = $1 WHERE id = $2`, [status, id]);
    }

    private mapRow(row: any): IProduct {
        return {
            id: row.id,
            name: row.name,
            description: row.description,
            price: Number(row.price),
            stock: row.stock,
            updatedAt: row.updated_at,
        };
    }
}
