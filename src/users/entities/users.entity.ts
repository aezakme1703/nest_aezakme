import { Column, DeleteDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity('users')
@Index('users_login_unique_active', ['login'], {
    unique: true,
    where: '"deletedAt" IS NULL'
})
@Index('users_email_unique_active', ['email'], {
    unique: true,
    where: '"deletedAt" IS NULL'
})
export class User {
    @PrimaryGeneratedColumn()
    id: number

    @Column({
        type: 'varchar',
        length: 255,
        nullable: false,
    })
    login: string

    @Column({
        type: 'varchar',
        length: 255,
        nullable: false,
    })
    email: string

    @Column({
        type: 'varchar',
        length: 255,
        nullable: false,
    })
    password: string

    @Column({
        type: 'int',
        nullable: false,
    })
    age: number

    @Column({
        type: 'varchar',
        length: 1000,
        nullable: true,
    })
    about: string

    @DeleteDateColumn()
    deletedAt: Date | null
}