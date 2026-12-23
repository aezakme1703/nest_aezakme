import { Type } from 'class-transformer';
import { IsInt, IsOptional,IsString, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UsersQueryDto {
    @ApiPropertyOptional({
        description: 'Page number for pagination',
        example: 1,
        minimum: 1,
        default: 1
    })
    @IsOptional()
    @Min(1)
    @IsInt()
    @Type(() => Number)
    page: number = 1;

    @ApiPropertyOptional({
        description: 'Number of users per page',
        example: 20,
        minimum: 1,
        maximum: 100,
        default: 20
    })
    @IsOptional()
    @Max(100)
    @Min(1)
    @IsInt()
    @Type(() => Number)
    limit: number = 20;

    @ApiPropertyOptional({
        description: 'Search users by search query',
        example: 'john'
    })
    @IsOptional()
    @IsString()
    search?: string;
}