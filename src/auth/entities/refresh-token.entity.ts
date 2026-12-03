import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "../../users/entities/users.entity.js";

@Entity('refresh_tokens')
export class RefreshToken {
    @PrimaryGeneratedColumn()
    id: number;
    
    @ManyToOne(() => User, {
        onDelete: 'CASCADE'
    })
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column({ type: 'varchar', length: 255, unique: true,  nullable: false })
    tokenHash: string;

    @Column({ type: 'timestamp', nullable: false })
    expiresAt: Date;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;
}