import { ApiProperty } from '@nestjs/swagger';




export class RoleCheckResponseDto {
  @ApiProperty({ example: 'BUYER', enum: ['BUYER', 'SELLER'] })
  role: string;
}