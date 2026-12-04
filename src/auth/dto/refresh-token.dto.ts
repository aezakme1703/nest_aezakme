import { IsDefined, IsNotEmpty, IsString } from "class-validator";

export class RefreshTokenDto {
    @IsDefined({message: `RefreshToken must be defined`})
    @IsNotEmpty({message: `RefreshToken cant be empty`})
    @IsString({ message: 'RefreshToken must be string' })
    refresh_token: string
}