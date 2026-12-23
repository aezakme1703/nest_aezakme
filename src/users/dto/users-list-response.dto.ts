import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from './user-response.dto.js';

export class UsersListResponseDto {
  @ApiProperty({
    type: [UserResponseDto],
    description: 'Array of user items',
  })
  items: UserResponseDto[];

  @ApiProperty({
    example: 42,
    description: 'Total number of users',
  })
  total_users: number;
}
