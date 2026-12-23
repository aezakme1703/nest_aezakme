import { ApiProperty } from "@nestjs/swagger";

export class AuthResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOi...<access-token-example>',
    description: 'JWT access token for request authorization',
  })
  access_token: string;

  @ApiProperty({
    example: '26D_aGvu0-XLybNxCu-pjDUntEETaHySJLcuph4LE9o',
    description: 'Single-use token to request a new token pair. Becomes invalid after a successful refresh.',
  })
  refresh_token: string;
}
