import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangedTypeOfVersionToNumber1797521533712
  implements MigrationInterface
{
  name = 'ChangedTypeOfVersionToNumber1797521533712';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "version"`);
    await queryRunner.query(
      `ALTER TABLE "user" ADD "version" integer NOT NULL DEFAULT '1'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "version"`);
    await queryRunner.query(
      `ALTER TABLE "user" ADD "version" character varying NOT NULL DEFAULT '1'`,
    );
  }
}
