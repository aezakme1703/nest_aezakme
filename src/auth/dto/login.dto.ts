import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator"

export class LoginDto {
    @IsNotEmpty({message: `Login cant be empty`})
    @IsString()
    @MinLength(3, {message: `Login must be at least 3 characters long`})
    @MaxLength(30, {message: `Login must be less than 30 symbols`})
    login: string


    @IsNotEmpty({ message: 'Password cannot be empty' })
    @IsString({ message: 'Password must be string' })
    @MinLength(8, {message: `Password must be at least 8 characters long`})
    @MaxLength(72, {message: `Password must be less than 72 symbols`})
    password: string

}