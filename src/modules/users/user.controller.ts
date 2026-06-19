import { Controller, Get, UseGuards, Post } from '@nestjs/common';
import { ApiExtraModels, ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { ClerkAuthGuard } from '../.././guard';
import { CurrentUserId } from '../../decorators/current-user-id.decorator';
import { UserService } from './user.service';
import { RoleCheckResponseDto } from './dtos/roleCheckResponse.dto';
import {
  ApiGetAllUsers,
  ApiGetRole,
  ApiGetUserStatus,
  ApiVerifyUser,
} from './responses/user.swagger';
import { PaginationQueryDto } from './dtos/pagination-query.dto';
import { UserVerifyDto } from './dtos/users-verify.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(ClerkAuthGuard)
@ApiExtraModels(RoleCheckResponseDto)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('role')
  @ApiGetRole()
  async getRole(
    @CurrentUserId() clerkUserId: string,
  ): Promise<RoleCheckResponseDto> {
    return this.userService.getUserRoleByClerkUserId(clerkUserId);
  }
  @Get('/auth/status')
  @ApiGetUserStatus()
  async getAuthStatus(@CurrentUserId() clerkUserId: string) {
    return this.userService.getUserStatus(clerkUserId);
  }
  @Get('all')
  @ApiGetAllUsers()
  async getUsers(
    @CurrentUserId() clerkUserId: string,
    dto: PaginationQueryDto,
  ) {
    await this.userService.getAllUsersPaginated(dto, clerkUserId);
  }
  @Post('verify-users')
  @ApiVerifyUser()
  async verifyUsers(@CurrentUserId() clerkUserId: string, dto: UserVerifyDto) {
    return this.userService.verifyUsers(clerkUserId, dto);
  }
}
