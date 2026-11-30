import { IsEmail, IsInt, IsNotEmpty, IsPositive, IsString, Max, Min } from "class-validator"

export class CreateUserDto {
    @IsString()
    @IsNotEmpty({message: `Login cant be empty`})
    login: string

    @IsNotEmpty({message: `Email cant be empty`})
    @IsEmail()
    email: string

    @IsString()
    @IsNotEmpty({message: `Password cant be empty`})
    password: string

    @IsInt({ message: 'Age must be an integer' })
    @IsPositive()
    @Min(14)
    @Max(120)
    @IsNotEmpty({message: `Age cant be empty`})
    age: number

    @IsString()
    about: string

}