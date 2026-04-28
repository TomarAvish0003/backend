import * as fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import KanaCard from '../models/kanaCard';
import { connectDB } from '../db';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedKana = async () => {
    await connectDB();
    const base = path.join(__dirname, "../../data/fixtures");
    const hiragana = JSON.parse(fs.readFileSync(path.join(base, "hiragana.json"), "utf-8"));
    const katakana = JSON.parse(fs.readFileSync(path.join(base, "katakana.json"), "utf-8"));

    await KanaCard.deleteMany({});
    await KanaCard.insertMany([...hiragana, ...katakana]);

    console.log("Kana data seeded");
    process.exit(0);
};

seedKana();