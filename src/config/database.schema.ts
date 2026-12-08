import { z } from 'zod'

export const databaseConfigSchema = z.object({ 
    DB_HOST: z.string().min(1, "DB_HOST is required"),
    DB_PORT: z.coerce.number().int().min(1).max(65535),
    DB_USERNAME: z.string().min(1, "DB_USERNAME is required"),
    DB_PASSWORD: z.string(),
    DB_DATABASE: z.string().min(1, "DB_DATABASE is required"),

    STATEMENT_TIMEOUT: z.coerce.number().int().positive(),
    IDLE_IN_TRANSACTION_SESSION_TIMEOUT: z.coerce.number().int().positive()
});