import { Schema, model } from 'mongoose';

const productSchema = new Schema(
    {
        _id: { type: String, required: true }, // Matches PostgreSQL UUID
        name: { type: String, required: true },
        description: { type: String, default: '' },
        price: { type: Number, required: true },
        stock: { type: Number, required: true, default: 0 },
    },
    { timestamps: true }
);

export const ProductMongoModel = model('Product', productSchema);
