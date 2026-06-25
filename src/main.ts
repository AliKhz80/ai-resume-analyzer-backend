import * as dotenv from 'dotenv';
dotenv.config();

export const PORT = process.env.PORT;

export const DATABASE_URL = process.env.DATABASE_URL;

export const JWT_SECRET = process.env.JWT_SECRET!;
export const JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN ?? '15m';
export const JWT_REFRESH_EXPIRES_IN_DAYS = Number(
  process.env.JWT_REFRESH_EXPIRES_IN_DAYS ?? 7
);

export const AWS_REGION = process.env.AWS_REGION!;
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID!;
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY!;
export const AWS_S3_BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME!;
export const AWS_CUSTOM_ENDPOINT = process.env.AWS_CUSTOM_ENDPOINT!;

export const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;

import('./bootstrap').then((c) => c.bootstrap());
