import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto{
  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}

export class LoginResponseDto {
  @ApiProperty({ example: 'user_39eopNtYgVsoVS5PmlYkDpGN1RU' })
  clerkUserId: string;

  @ApiProperty({ example: 'BUYER', enum: ['BUYER', 'SELLER'] })
  role: string;

  @ApiProperty({ example: 'tok_abc123xyz' })
  signInToken: string;
}

export class RoleCheckResponseDto {
  @ApiProperty({ example: 'BUYER', enum: ['BUYER', 'SELLER'] })
  role: string;
}