export interface IProduct {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    updatedAt?: Date;
}

export interface IProductRepository {
    create(data: Omit<IProduct, 'id' | 'updatedAt'>): Promise<IProduct>;
    findAll(): Promise<IProduct[]>;
    findById(id: string): Promise<IProduct | null>;
    update(id: string, data: Partial<Omit<IProduct, 'id'>>): Promise<IProduct | null>;
    delete(id: string): Promise<boolean>;
}
