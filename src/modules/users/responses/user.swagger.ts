import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiOkResponse,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';

import { RoleCheckResponseDto } from '../dtos/roleCheckResponse.dto';
import { UserStatusResponseDto } from '../dtos/userStatus.dto';
import { PaginatedUsersResponseDto } from './dtos/paginated-response.dto';
import { VerifyUserResponseDto } from './dtos/verify-user-response.dto';
import { UserVerifyDto } from '../dtos/users-verify.dto';
export function ApiGetRole() {
  return applyDecorators(
    ApiOperation({
      summary: "Get the current user's role",
      description:
        'Retrieves the role of the currently authenticated user based on their Clerk user ID. Returns the role information including user type such as buyer, seller, admin, or team member.',
    }),
    ApiResponse({ status: 200, type: RoleCheckResponseDto }),
    ApiResponse({ status: 404, description: 'User not found.' }),
  );
}

export function ApiGetUserStatus() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get current user status',
      description:
        'Retrieves the full status of the currently authenticated user including profile completion, verification status, onboarding step, onboarding type, role, and associated buyer/seller IDs.',
    }),
    ApiOkResponse({ type: UserStatusResponseDto }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 404, description: 'User not found.' }),
  );
}
export function ApiGetAllUsers() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get paginated list of all users',
      description:
        'Returns a paginated list of users with metadata including page, limit, total, and totalPages. Accessible only by admins.',
    }),
    ApiQuery({
      name: 'page',
      description: 'Page number (default 1)',
      required: false,
      type: Number,
    }),
    ApiQuery({
      name: 'limit',
      description: 'Number of users per page (default 10)',
      required: false,
      type: Number,
    }),
    ApiOkResponse({ type: PaginatedUsersResponseDto }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 403, description: 'Forbidden, admin only.' }),
  );
}
export function ApiVerifyUser() {
  return applyDecorators(
    ApiOperation({
      summary: 'Verify a user',
      description:
        'Verify a user by their clerkUserId. Only accessible by admins.',
    }),
    ApiBody({ type: UserVerifyDto }), // <-- describes request body
    ApiOkResponse({ type: VerifyUserResponseDto }),
    ApiResponse({ status: 401, description: 'Authentication required.' }),
    ApiResponse({ status: 403, description: 'Forbidden, admin only.' }),
    ApiResponse({ status: 404, description: 'User not found.' }),
  );
}
