import 'dotenv/config';
import { DataSource } from "typeorm"
import { User } from "../users/entities/users.entity.js"
import { RefreshToken } from '../auth/entities/refresh-token.entity.js';


export const dataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    entities: [User, RefreshToken],

    synchronize: false,
    migrations: ['src/migrations/**/*{.js,.ts}'],
    migrationsRun: true
})