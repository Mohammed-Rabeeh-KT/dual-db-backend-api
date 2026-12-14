import { Schema, model } from 'mongoose';

const userSchema = new Schema(
    {
        _id: { type: String, required: true }, // Matches PostgreSQL UUID
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ['ADMIN', 'USER'], default: 'USER' },
    },
    { timestamps: true }
);

export const UserMongoModel = model('User', userSchema);
