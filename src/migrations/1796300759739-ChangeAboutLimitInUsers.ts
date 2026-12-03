import type { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeAboutLimitInUsers1796300759739 implements MigrationInterface {
    name = 'ChangeAboutLimitInUsers1796300759739'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "about"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "about" character varying(1000)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "about"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "about" character varying(255)`);
    }

}
