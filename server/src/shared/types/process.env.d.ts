export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: "development" | "production" | "test";

      PORT: string;
      WS_PATH: string;
      SALT: string;
      CLIENT_URL: string;

      // root admin
      ROOT_ADMIN_NAME: string;
      ROOT_ADMIN_EMAIL: string;
      ROOT_ADMIN_PASSWORD: sring;

      // Redis / Valkey
      REDIS_URL: string;

      // Qdrant
      QDRANT_URL: string;

      // MongoDB
      MONGODB_URI: string;
      MONGODB_DB_NAME: string;

      // Neo4j
      NEO4J_URI: string;
      NEO4J_USERNAME: string;
      NEO4J_PASSWORD: string;

      // Gemini
      GEMINI_API_KEY: string;
      GEMINI_BASE_URL: string;
      GEMENI_TTS_MODEL: string;
      GEMINI_MODEL: string;

      // Resend - email sending services
      RESEND_API_KEY: string;

      // JWT Secrets
      JWT_ACCESS_SECRET: string;
      JWT_REFRESH_SECRET: string;

      //bull mq
      BULL_BOARD_PASSWORD: string;
    }
  }
}
