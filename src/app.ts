import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { pgPool } from './config/postgres';
import authRoutes from './routes/auth.routes';
import productRoutes from './routes/product.routes';
import { setupSwagger } from './docs/swagger';
import { errorHandler } from './middlewares/error.middleware';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check proving both SQL & MongoDB are connected
app.get('/health', async (_req, res) => {
    try {
        await pgPool.query('SELECT 1');
        const mongoConnected = mongoose.connection.readyState === 1;
        res.status(200).json({
            status: 'OK',
            postgres: 'CONNECTED',
            mongodb: mongoConnected ? 'CONNECTED' : 'DISCONNECTED',
        });
    } catch (error) {
        res.status(500).json({ status: 'ERROR', message: String(error) });
    }
});

// Swagger Documentation
setupSwagger(app);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// Global Error Handler
app.use(errorHandler);
