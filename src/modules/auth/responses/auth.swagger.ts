import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import {
  BuyerTypes,
  UserTypes,
} from '../../../constants/enums/buyer-types.enum';
import { LoginDto } from '../dtos/login.dto';
import { SignupDto } from '../dtos/signup.dto';
import {
  ExistingUserResponseDto,
  SignupResponseDto,
} from './dtos/signUp.response.dto';

export function ApiSignup() {
  return applyDecorators(
    ApiOperation({
      summary: 'Register a new user',
      description: `
Sign up as one of the following user types:
- **INDIVIDUAL** – individual buyer
- **BUSINESS** – business buyer (creates a buyer + business record)
- **SELLER** – seller account
- **TEAM_MEMBER** – invited team member (requires \`teamMemberId\` and \`inviteType\` in the body, obtained from the Clerk invite \`publicMetadata\`)

Returns a session token in both the response body and an \`httpOnly\` cookie.
If the email already exists with matching password, returns **409** with existing user data and a fresh token.
      `.trim(),
    }),
    ApiParam({
      name: 'userType',
      enum: [
        BuyerTypes.BUSINESS,
        BuyerTypes.INDIVIDUAL,
        UserTypes.SELLER,
        UserTypes.TEAM_MEMBER,
      ],
    }),
    ApiBody({ type: SignupDto }),
    ApiResponse({
      status: 201,
      type: SignupResponseDto,
      description: 'User created successfully',
    }),
    ApiResponse({
      status: 409,
      type: ExistingUserResponseDto,
      description:
        'Email already exists — returns existing user data with a fresh token',
    }),
    ApiResponse({
      status: 400,
      description: 'Validation error or weak/breached password',
    }),
    ApiResponse({
      status: 401,
      description: 'Email exists but password is incorrect',
    }),
  );
}

export function ApiLogin() {
  return applyDecorators(
    ApiOperation({
      summary: 'Login',
      description:
        'Authenticate with email and password. Returns a session JWT in the response body and sets an `httpOnly` cookie.',
    }),
    ApiBody({ type: LoginDto }),
    ApiResponse({
      status: 200,
      description: 'Login successful — returns session token',
    }),
    ApiResponse({ status: 401, description: 'Invalid credentials' }),
  );
}
