import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './db';

// Import Route Handlers
import kanaRouter from './routes/kana';
import authRouter from './routes/auth';
import userRouter from './routes/user';

// Load environment variables
dotenv.config();

(async () => {
    // 1. Initialize MongoDB Connection
    await connectDB();

    const app: Express = express();
    const PORT = process.env.PORT || 5000;

    app.use(cors());

    // 2. Global Middleware (CORS FIX APPLIED HERE)
   // app.use(cors({
       // origin: process.env.CLIENT_URL || 'http://localhost:3000',
        //credentials: true,
        // Explicitly allow PATCH for SRS/XP syncing and OPTIONS for preflight checks
        //methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        //allowedHeaders: ['Content-Type', 'Authorization']
    //}));
    
    app.use(express.json());

    // 3. API Routes
    // Handle Character Data
    app.use('/api/kana', kanaRouter);
    
    // Handle Registration, Login, and JWT issuance
    app.use('/api/auth', authRouter);
    
    // Handle User Profile, XP, and SRS/Mastery Syncing
    app.use('/api/user', userRouter);

    // 4. Health Check / Root Route
    app.get('/', (req: Request, res: Response) => {
        res.json({ 
            message: 'NihonQuest API is active',
            version: '1.0.0',
            timestamp: new Date().toISOString()
        });    
    });

    // 5. Global Error Handler
    app.use((err: any, req: Request, res: Response, next: any) => {
        console.error('🔥 Server Error:', err.stack);
        res.status(500).json({ 
            message: 'An internal server error occurred',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    });

    // 6. Start Server
    app.listen(PORT, () => {
        console.log(`
        🚀  SHOGUN SERVER RUNNING
        -------------------------
        URL: http://localhost:${PORT}
        MODE: ${process.env.NODE_ENV || 'development'}
        -------------------------
        `);
    });
})();