import { registerAs } from '@nestjs/config';
import { databaseConfigSchema } from '../config/database.schema.js';


export default registerAs('database', () => {
    const env = databaseConfigSchema.parse(process.env);

    return {
        host: env.DB_HOST,
        port: env.DB_PORT,
        username: env.DB_USERNAME,
        password: env.DB_PASSWORD,
        database: env.DB_DATABASE,

        statementTimeout: env.STATEMENT_TIMEOUT,
        idleInTransactionSessionTimeout: env.IDLE_IN_TRANSACTION_SESSION_TIMEOUT,
    }

});
