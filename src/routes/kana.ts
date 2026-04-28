import express, { Router, Request, Response } from 'express';
import KanaCard from '../models/kanaCard';

const router: Router = express.Router();

// GET /api/kana?type=hiragana
router.get("/", async (req: Request, res: Response) => {
  try {
    const { type } = req.query;
    
    // Create filter only if type is provided
    const filter = type ? { type: (type as string).toLowerCase() } : {};
    
    const kanas = await KanaCard.find(filter);
    res.json(kanas);
  } catch (error) {
    console.error("Error fetching kana:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;