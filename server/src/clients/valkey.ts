import Redis from "ioredis";

if (!process.env.REDIS_URL) {
  throw new Error("VALKEY_URL is not set");
}

export const valkey = new Redis(process.env.REDIS_URL);

valkey.on("connect", () => console.log("✅ Valkey connected"));
valkey.on("error", (err) => console.error("❌ Valkey error:", err));
