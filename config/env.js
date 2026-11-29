import { config } from "dotenv";

config({ path: `.env.${process.env.NODE_ENV || 'development'}.local`} );

export const {
  PORT,
  NODE_ENV,
  DATABASE_URL,
  JWT_ACCESS_SECRET,
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN,
  ARCJET_KEY,
  ARCJET_ENV,
  QSTASH_URL,
  QSTASH_TOKEN,
  QSTASH_CURRENT_SIGNING_KEY,
  QSTASH_NEXT_SIGNING_KEY,
  SERVER_URL,
  EMAIL_USER,
  EMAIL_PASSWORD,
} = process.env;