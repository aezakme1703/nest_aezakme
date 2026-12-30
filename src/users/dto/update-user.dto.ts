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