import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { UpdateBusinessInfoResponseDto } from './dtos/update-business-info.response.dto';
import { CreateBuyerPreferencesResponseDto } from './dtos/buyer.response.dto';
import { InviteBusinessTeamMembersDto } from '.././dtos/invite-business-team-members.dto';
import { InviteBusinessTeamMembersResponseDto } from './dtos/invite-business-team-members.response.dto';
import { VerifyUserDto } from '../dtos/verify-user.dto';
import { VerifyBuyerResponseDto } from './dtos/verify-buyer.response.dto';

export function ApiUpdateBusinessInfo() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update buyer business information',
      description:
        'Allows an authenticated business buyer to update their company details during onboarding. Returns the updated business information record.',
    }),
    ApiOkResponse({ type: UpdateBusinessInfoResponseDto }),
  );
}

export function ApiCreateBuyerPreferences() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create or update buyer preferences',
      description:
        'Allows an authenticated buyer to set or update their storage preferences during onboarding. Returns the saved buyer preferences record.',
    }),
    ApiOkResponse({ type: CreateBuyerPreferencesResponseDto }),
  );
}

export function ApiInviteTeamMembers() {
  return applyDecorators(
    ApiOperation({
      summary: 'Invite business team members',
      description:
        'Allows an authenticated business buyer to send invitations to team members who will join the business account. Returns the result of the invitation process including sent invite details.',
    }),
    ApiBody({ type: InviteBusinessTeamMembersDto }),
    ApiOkResponse({ type: InviteBusinessTeamMembersResponseDto }),
  );
}

export function ApiVerifyUser() {
  return applyDecorators(
    ApiOperation({
      summary: 'Submit buyer identity verification documents',
      description:
        'Allows an authenticated buyer to submit identity verification documents including a required ID document, and optionally a visa image and trade licence. Accepts multipart/form-data and returns the verification status.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({ type: VerifyUserDto }),
    ApiOkResponse({ type: VerifyBuyerResponseDto }),
  );
}
