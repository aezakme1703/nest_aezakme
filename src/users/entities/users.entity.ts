import { Column, DeleteDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number

    @Column({
        type: 'varchar',
        length: 255,
        unique: true,
        nullable: false,
    })
    login: string

    @Column({
        type: 'varchar',
        length: 255,
        unique: true,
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