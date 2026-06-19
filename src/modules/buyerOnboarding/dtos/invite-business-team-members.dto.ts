import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEmail,
  IsOptional,
  ValidateIf,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class InviteBusinessTeamMembersDto {
  @ApiPropertyOptional({
    example: true,
    description: 'If true, skip this step and just advance onboarding.',
  })
  @IsOptional()
  @IsBoolean()
  skipped?: boolean;

  @ApiPropertyOptional({
    type: [String],
    example: ['member1@company.com', 'member2@company.com'],
    description: 'List of team member emails to invite.',
  })
  @ValidateIf((dto: InviteBusinessTeamMembersDto) => !dto.skipped)
  @IsArray()
  @ArrayNotEmpty()
  @IsEmail({}, { each: true })
  emails?: string[];
}
