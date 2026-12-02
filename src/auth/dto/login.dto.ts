import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator"

export class LoginDto {
    @IsNotEmpty({message: `Login cant be empty`})
    @IsString({ message: 'Login must be string' })
    login: string


    @IsNotEmpty({ message: 'Password cannot be empty' })
    @IsString({ message: 'Password must be string' })
    password: string

}