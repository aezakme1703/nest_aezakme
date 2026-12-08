import { registerAs } from '@nestjs/config';
import { z } from 'zod';


const appConfigSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]),
    APP_PORT: z.coerce.number().int().min(1).max(65535),
})



export default registerAs('app', () => {
    const env = appConfigSchema.parse(process.env);

    return {
        nodeEnv: env.NODE_ENV,
        port: env.APP_PORT,
    }

});
