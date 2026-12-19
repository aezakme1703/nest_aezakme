import type { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtToUsers1797684340863 implements MigrationInterface {
    name = 'AddDeletedAtToUsers1797684340863'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "deletedAt" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deletedAt"`);
    }

}
