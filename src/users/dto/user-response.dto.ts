import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDto {
   @ApiProperty({
    example: 1,
    description: 'Unique user identifier',
  })
  id: number;

  @ApiProperty({
    example: 'test123',
    description: 'Unique username / login',
  })
  login: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  email: string;

  @ApiProperty({
    example: 25,
    description: 'User age in years',
    minimum: 0,
  })
  age: number;

  @ApiPropertyOptional({
    example: 'Backend developer passionate about TypeScript and NestJS',
    description: 'Short user bio or description',
    nullable: true,
  })
  about?: string | null;
}
