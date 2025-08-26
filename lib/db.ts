import mongoose from "mongoose";

declare global {
  var _mongooseCached:
    | { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }
    | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI as string;
if (!MONGODB_URI)
  throw new Error("MONGODB_URI is not set. Add it to your .env.local");

let cached = global._mongooseCached || { conn: null, promise: null };
global._mongooseCached = cached;

export async function dbConnect() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI!, { bufferCommands: false });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
