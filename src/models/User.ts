import { Schema, model, Document } from 'mongoose';

export interface IMastery {
    stability: number;
    lastSeen: Date;
    hits: number;
    mistakes: number;
}

export interface IUser extends Document {
    email: string;
    username?: string;
    password: string;
    xp: number;
    level: number;
    streak: number;
    lastActive: Date;
    // New field for SRS tracking
    mastery: Map<string, IMastery>; 
}

const UserSchema = new Schema<IUser>({
    email: { type: String, required: true, unique: true },
    username: { type: String },
    password: { type: String, required: true },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now },
    // Defaults to an empty map
    mastery: {
        type: Map,
        of: {
            stability: { type: Number, default: 20 },
            lastSeen: { type: Date, default: Date.now },
            hits: { type: Number, default: 0 },
            mistakes: { type: Number, default: 0 }
        },
        default: {}
    }
});

export default model<IUser>("User", UserSchema);