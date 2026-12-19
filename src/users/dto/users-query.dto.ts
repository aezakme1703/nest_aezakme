import { Type } from "class-transformer"
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class UsersQueryDto {
    @IsOptional()
    @Min(1)
    @IsInt()
    @Type(() => Number)
    page: number = 1

    @IsOptional()
    @Max(100)
    @Min(1)
    @IsInt()
    @Type(() => Number)
    limit: number = 20

    @IsOptional()
    @IsString()
    search?: string
}