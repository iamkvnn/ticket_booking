import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1779012729203 implements MigrationInterface {
    name = 'Init1779012729203'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`concerts\` (\`id\` varchar(36) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, \`name\` varchar(255) NOT NULL, \`description\` text NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`ticket_categories\` (\`id\` varchar(36) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, \`concertId\` varchar(255) NOT NULL, \`name\` varchar(255) NOT NULL, \`price\` bigint NOT NULL, \`totalQuantity\` int NOT NULL DEFAULT '0', \`reservedQuantity\` int NOT NULL DEFAULT '0', \`soldQuantity\` int NOT NULL DEFAULT '0', \`isActive\` tinyint NOT NULL DEFAULT 1, INDEX \`IDX_67d2ab7f2746daec039d0988a0\` (\`concertId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`users\` (\`id\` varchar(36) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, \`email\` varchar(255) NOT NULL, \`name\` varchar(255) NOT NULL, \`role\` enum ('user', 'admin') NOT NULL DEFAULT 'user', \`password\` varchar(255) NOT NULL, UNIQUE INDEX \`IDX_630a929bfca852d724cb66820b\` (\`email\`, \`role\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`vouchers\` (\`id\` varchar(36) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, \`code\` varchar(255) NOT NULL, \`name\` varchar(255) NOT NULL, \`discountType\` enum ('percentage', 'fixed_amount') NOT NULL, \`discountValue\` bigint NOT NULL, \`maxDiscountAmount\` bigint NOT NULL, \`minOrderAmount\` bigint NOT NULL, \`usageLimit\` int NOT NULL DEFAULT '0', \`usedCount\` int NOT NULL DEFAULT '0', \`perUserLimit\` int NOT NULL DEFAULT '1', \`startsAt\` timestamp NOT NULL, \`endsAt\` timestamp NOT NULL, UNIQUE INDEX \`IDX_efc30b2b9169e05e0e1e19d6dd\` (\`code\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`bookings\` (\`id\` varchar(36) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, \`userId\` varchar(36) NOT NULL, \`voucherId\` varchar(36) NULL, \`idempotencyKey\` varchar(255) NULL, \`status\` enum ('waiting_payment', 'paid', 'cancelled') NOT NULL DEFAULT 'waiting_payment', \`subtotalAmount\` bigint NOT NULL, \`discountAmount\` bigint NOT NULL DEFAULT '0', \`totalAmount\` bigint NOT NULL, \`expiresAt\` timestamp NOT NULL, UNIQUE INDEX \`IDX_84c1ad0eead15fd9bbd39853a1\` (\`idempotencyKey\`, \`userId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`booking_items\` (\`id\` varchar(36) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, \`bookingId\` varchar(255) NOT NULL, \`ticketCategoryId\` varchar(255) NOT NULL, \`quantity\` int NOT NULL, \`unitPrice\` bigint NOT NULL, \`lineTotal\` bigint NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`voucher_redemptions\` (\`id\` varchar(36) NOT NULL, \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` timestamp(6) NULL, \`voucherId\` varchar(255) NOT NULL, \`userId\` varchar(255) NOT NULL, \`usedCount\` int NOT NULL DEFAULT '0', UNIQUE INDEX \`IDX_a36a56ceef6a466065edf314cb\` (\`voucherId\`, \`userId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`ticket_categories\` ADD CONSTRAINT \`FK_67d2ab7f2746daec039d0988a07\` FOREIGN KEY (\`concertId\`) REFERENCES \`concerts\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`bookings\` ADD CONSTRAINT \`FK_38a69a58a323647f2e75eb994de\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`bookings\` ADD CONSTRAINT \`FK_7070f4cc6649ebd8a4c4b21ffa1\` FOREIGN KEY (\`voucherId\`) REFERENCES \`vouchers\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`booking_items\` ADD CONSTRAINT \`FK_13671e33965ca9dca96bd3c733e\` FOREIGN KEY (\`bookingId\`) REFERENCES \`bookings\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`booking_items\` ADD CONSTRAINT \`FK_bfcf403b58ee2b1d30db0f8db4d\` FOREIGN KEY (\`ticketCategoryId\`) REFERENCES \`ticket_categories\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`voucher_redemptions\` ADD CONSTRAINT \`FK_de21f6664270e5708497e297463\` FOREIGN KEY (\`voucherId\`) REFERENCES \`vouchers\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`voucher_redemptions\` ADD CONSTRAINT \`FK_85d9ec1007a60538c4642b97dde\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`voucher_redemptions\` DROP FOREIGN KEY \`FK_85d9ec1007a60538c4642b97dde\``);
        await queryRunner.query(`ALTER TABLE \`voucher_redemptions\` DROP FOREIGN KEY \`FK_de21f6664270e5708497e297463\``);
        await queryRunner.query(`ALTER TABLE \`booking_items\` DROP FOREIGN KEY \`FK_bfcf403b58ee2b1d30db0f8db4d\``);
        await queryRunner.query(`ALTER TABLE \`booking_items\` DROP FOREIGN KEY \`FK_13671e33965ca9dca96bd3c733e\``);
        await queryRunner.query(`ALTER TABLE \`bookings\` DROP FOREIGN KEY \`FK_7070f4cc6649ebd8a4c4b21ffa1\``);
        await queryRunner.query(`ALTER TABLE \`bookings\` DROP FOREIGN KEY \`FK_38a69a58a323647f2e75eb994de\``);
        await queryRunner.query(`ALTER TABLE \`ticket_categories\` DROP FOREIGN KEY \`FK_67d2ab7f2746daec039d0988a07\``);
        await queryRunner.query(`DROP INDEX \`IDX_a36a56ceef6a466065edf314cb\` ON \`voucher_redemptions\``);
        await queryRunner.query(`DROP TABLE \`voucher_redemptions\``);
        await queryRunner.query(`DROP TABLE \`booking_items\``);
        await queryRunner.query(`DROP INDEX \`IDX_84c1ad0eead15fd9bbd39853a1\` ON \`bookings\``);
        await queryRunner.query(`DROP TABLE \`bookings\``);
        await queryRunner.query(`DROP INDEX \`IDX_efc30b2b9169e05e0e1e19d6dd\` ON \`vouchers\``);
        await queryRunner.query(`DROP TABLE \`vouchers\``);
        await queryRunner.query(`DROP INDEX \`IDX_630a929bfca852d724cb66820b\` ON \`users\``);
        await queryRunner.query(`DROP TABLE \`users\``);
        await queryRunner.query(`DROP INDEX \`IDX_67d2ab7f2746daec039d0988a0\` ON \`ticket_categories\``);
        await queryRunner.query(`DROP TABLE \`ticket_categories\``);
        await queryRunner.query(`DROP TABLE \`concerts\``);
    }

}
