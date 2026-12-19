import { Transform, Type } from "class-transformer"
import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, Max, MaxLength, Min, MinLength } from "class-validator"

export class UpdateUserDto {
    @IsOptional()
    @IsNotEmpty({message: `Email cant be empty`})
    @IsEmail({}, {message: `Email has incorrect format`})
    @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
    email?: string

    @IsOptional()
    @IsNotEmpty({ message: 'Password cannot be empty' })
    @IsString({ message: 'Password must be string' })
    @MinLength(8, {message: `Password must be at least 8 characters long`})
    @MaxLength(72, {message: `Password must be less than 72 symbols`})
    password?: string

    @IsOptional()
    @IsNotEmpty({message: `Age cant be empty`})
    @IsInt({ message: 'Age must be an integer' })
    @Min(14)
    @Max(120)
    @Type(() => Number)
    age?: number

    @IsOptional()
    @IsString({ message: 'About must be string' })
    @MaxLength(1000, {message: `About must be less than 1000 symbols`})
    about?: string

}