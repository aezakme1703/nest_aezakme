import 'dotenv/config'
import { DataSource } from "typeorm"
import { User } from "../users/entities/users.entity.js"
import { RefreshToken } from '../auth/entities/refresh-token.entity.js';
import { databaseConfigSchema } from '../config/database.schema.js';

const env = databaseConfigSchema.parse(process.env);


export const dataSource = new DataSource({
    type: "postgres",
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_DATABASE,
    entities: [User, RefreshToken],

    synchronize: false,
    migrations: ['src/migrations/**/*{.js,.ts}'],
    migrationsRun: true,

    extra: {
        statement_timeout: env.STATEMENT_TIMEOUT,
        idle_in_transaction_session_timeout: env.IDLE_IN_TRANSACTION_SESSION_TIMEOUT
    }
})