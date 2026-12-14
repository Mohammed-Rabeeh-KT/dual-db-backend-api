import { IUser, IUserRepository } from '../../interfaces/user.interface';
import { SqlUserRepository } from '../sql/user.sql.repo';
import { MongoUserRepository } from '../mongo/user.mongo.repo';

export class DualSyncUserRepository implements IUserRepository {
    constructor(
        private readonly sqlRepo: SqlUserRepository,
        private readonly mongoRepo: MongoUserRepository
    ) { }

    async create(data: Omit<IUser, 'id' | 'createdAt'>): Promise<IUser> {
        const created = await this.sqlRepo.create(data);
        try {
            await this.mongoRepo.upsertWithId(created);
            await this.sqlRepo.markSyncStatus(created.id, 'SYNCED');
        } catch (error) {
            console.error(`Mongo user sync failed for ${created.id}:`, error);
            await this.sqlRepo.markSyncStatus(created.id, 'PENDING_SYNC');
        }
        return created;
    }

    async findByEmail(email: string): Promise<IUser | null> {
        return this.sqlRepo.findByEmail(email);
    }

    async findAll(): Promise<Omit<IUser, 'passwordHash'>[]> {
        return this.sqlRepo.findAll();
    }
}
