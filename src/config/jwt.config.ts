import { registerAs } from '@nestjs/config';
import { z } from 'zod';
import ms from 'ms';

const jwtConfigSchema = z.object({
  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),

  JWT_EXPIRES_IN: z
    .string()
    .regex(/^\d+(ms|s|m|h|d|w|y)$/i, 'Invalid JWT_EXPIRES_IN format'),

  JWT_REFRESH_EXPIRES_IN: z
    .string()
    .regex(
      /^\d+(ms|s|m|h|d|w|y)$/i,
      'Invalid JWT_REFRESH_EXPIRES_IN format',
    ),
});


export default registerAs('jwt', () => {
    const env = jwtConfigSchema.parse(process.env);

    const accessExpiresInMs = ms(env.JWT_EXPIRES_IN as ms.StringValue);
    const refreshExpiresInMs = ms(env.JWT_REFRESH_EXPIRES_IN as ms.StringValue);

    if (accessExpiresInMs === undefined || !Number.isFinite(accessExpiresInMs) || accessExpiresInMs <= 0) {
        throw new Error(
            'JWT_EXPIRES_IN must be a valid positive duration',
        );
    }

    if (refreshExpiresInMs === undefined || !Number.isFinite(refreshExpiresInMs) || refreshExpiresInMs <= 0) {
        throw new Error(
            'JWT_REFRESH_EXPIRES_IN must be a valid positive duration',
        );
    }

    return {
        secret: env.JWT_SECRET,
        accessExpiresIn: env.JWT_EXPIRES_IN,
        refreshExpiresInMs
    }

});