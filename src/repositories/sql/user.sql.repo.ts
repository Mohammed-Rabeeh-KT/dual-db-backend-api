import { pgPool } from '../../config/postgres';
import { IUser, IUserRepository } from '../../interfaces/user.interface';

export class SqlUserRepository implements IUserRepository {
  async create(data: Omit<IUser, 'id' | 'createdAt'>): Promise<IUser> {
    const res = await pgPool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.name, data.email, data.passwordHash, data.role]
    );
    return this.mapRow(res.rows[0]);
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const res = await pgPool.query(`SELECT * FROM users WHERE email = $1`, [email]);
    return res.rows[0] ? this.mapRow(res.rows[0]) : null;
  }

  async findAll(): Promise<Omit<IUser, 'passwordHash'>[]> {
    const res = await pgPool.query(
      `SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC`
    );
    return res.rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      createdAt: r.created_at,
    }));
  }

  async markSyncStatus(id: string, status: 'SYNCED' | 'PENDING_SYNC'): Promise<void> {
    await pgPool.query(`UPDATE users SET sync_status = $1 WHERE id = $2`, [status, id]);
  }

  private mapRow(row: any): IUser {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      createdAt: row.created_at,
    };
  }
}
