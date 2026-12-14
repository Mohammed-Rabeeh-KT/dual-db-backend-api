import { IUser } from '../../interfaces/user.interface';
import { UserMongoModel } from '../../models/mongo/user.model';

export class MongoUserRepository {
    async upsertWithId(user: IUser): Promise<void> {
        await UserMongoModel.findByIdAndUpdate(
            user.id,
            {
                _id: user.id,
                name: user.name,
                email: user.email,
                passwordHash: user.passwordHash,
                role: user.role,
            },
            { upsert: true, new: true }
        );
    }
}
