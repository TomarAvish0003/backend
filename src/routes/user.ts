import express, { Router, Request, Response } from 'express';
import { protect, AuthRequest } from '../middleware/auth';
import User from '../models/User';

const router: Router = express.Router();

// GET Profile - Ensures session persists on refresh
router.get('/me', protect, async (req: AuthRequest, res: Response) => {
    try {
        const user = await User.findById(req.user?.id).select('-password');
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (err: any) {
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// backend/routes/user.ts
router.post('/sync-drill', protect, async (req: AuthRequest, res: Response) => {
    const { charId, isCorrect, xpEarned } = req.body;
    const id = charId.toLowerCase(); // Standardize key

    try {
        const user = await User.findById(req.user?.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        // 1. Get current stats safely (handle both Map and Plain Object)
        const masteryObj = user.mastery instanceof Map ? Object.fromEntries(user.mastery) : user.mastery;
        const current = masteryObj[id] || { stability: 20, hits: 0, mistakes: 0 };

        // 2. Logic: High stakes movement
        let newStability = current.stability || 20;
        if (isCorrect) {
            newStability = Math.min(100, newStability + 20);
        } else {
            newStability = Math.max(0, newStability - 40); 
        }

        const updatedStats = {
            stability: newStability,
            lastSeen: new Date(),
            hits: (current.hits || 0) + (isCorrect ? 1 : 0),
            mistakes: (current.mistakes || 0) + (isCorrect ? 0 : 1)
        };

        // 3. ATOMIC UPDATE: This is the ONLY way to fix the object shown in your SS
        const updatedUser = await User.findOneAndUpdate(
            { _id: req.user?.id },
            { 
                $set: { [`mastery.${id}`]: updatedStats },
                $inc: { xp: xpEarned }
            },
            { new: true, lean: true } // lean: true makes it easier for frontend to read
        ).select('-password');

        console.log(`✅ [DB_SYNC] Updated ${id} to ${newStability}%`);
        res.json(updatedUser);
    } catch (err: any) {
        console.error("🔥 [DB_ERROR]:", err.message);
        res.status(500).json({ error: err.message });
    }
});

export default router;