import { Transform, Type } from 'class-transformer';
import {
    IsEmail,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Max,
    MaxLength,
    Min,
    MinLength
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
    @ApiPropertyOptional({
        description: 'User email address',
        example: 'user@example.com',
        maxLength: 255
    })
    @IsOptional()
    @IsNotEmpty({ message: 'Email cant be empty' })
    @IsEmail({}, { message: 'Email has incorrect format' })
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim().toLowerCase() : value
    )
    email?: string;

    @ApiPropertyOptional({
        description: 'User password (minimum 8, maximum 72 characters)',
        example: 'StrongPassword123',
        minLength: 8,
        maxLength: 72
    })
    @IsOptional()
    @IsNotEmpty({ message: 'Password cannot be empty' })
    @IsString({ message: 'Password must be string' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @MaxLength(72, { message: 'Password must be less than 72 symbols' })
    password?: string;

    @ApiPropertyOptional({
        description: 'User age (14-120)',
        example: 25,
        minimum: 14,
        maximum: 120
    })
    @IsOptional()
    @IsNotEmpty({ message: 'Age cant be empty' })
    @IsInt({ message: 'Age must be an integer' })
    @Min(14)
    @Max(120)
    @Type(() => Number)
    age?: number;

    @ApiPropertyOptional({
        description: 'Information about the user',
        example: 'Software developer',
        maxLength: 1000
    })
    @IsOptional()
    @IsString({ message: 'About must be string' })
    @MaxLength(1000, {
        message: 'About must be less than 1000 symbols'
    })
    about?: string;
}