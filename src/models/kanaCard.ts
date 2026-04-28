import { Schema, model, Document } from "mongoose";

export interface IKanaCard extends Document {
  char: string;        // e.g., "あ"
  romaji: string;      // "a"
  type: "hiragana" | "katakana";
  subset?: string;     // e.g., "basic", "digraphs"
  example?: string;    // "あめ"
  description?: string;
}

const KanaCardSchema = new Schema<IKanaCard>({
  char: { type: String, required: true },
  romaji: { type: String, required: true },
  type: { type: String, enum: ["hiragana", "katakana"], required: true },
  subset: { type: String },
  example: { type: String },
  description: { type: String },
});

export default model<IKanaCard>("KanaCard", KanaCardSchema);