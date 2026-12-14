export type UserRole = 'ADMIN' | 'USER';

export interface IUser {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    createdAt?: Date;
}

export interface IUserRepository {
    create(data: Omit<IUser, 'id' | 'createdAt'>): Promise<IUser>;
    findByEmail(email: string): Promise<IUser | null>;
    findAll(): Promise<Omit<IUser, 'passwordHash'>[]>;
}
