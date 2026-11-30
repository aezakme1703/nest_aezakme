import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, Max, MaxLength, Min, MinLength } from "class-validator"

export class CreateUserDto {
    @IsString()
    @IsNotEmpty({message: `Login cant be empty`})
    @MinLength(3)
    @MaxLength(30)
    login: string

    @IsEmail()
    @IsNotEmpty({message: `Email cant be empty`})
    email: string

    @IsString()
    @IsNotEmpty({ message: 'Password cannot be empty' })
    @MinLength(8)
    @MaxLength(72)
    password: string

    @IsInt({ message: 'Age must be an integer' })
    @Min(14)
    @Max(120)
    @IsNotEmpty({message: `Age cant be empty`})
    age: number

    @IsString()
    @IsOptional()
    about?: string

}