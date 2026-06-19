import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { InviteSellerTeamMembersResponseDto } from './dtos/invite-seller-team-members.response.dto';
import { UpsertSellerBusinessResponseDto } from './dtos/upsert-seller-business.response.dto';
import {
  UpdateSellerOperationCapabilitiesResponseDto,
  UpdateSellerOperationsResponseDto,
  VerifySellerResponseDto,
} from './dtos/seller.response.dto';
import { UpdateSellerOperationCapabilitiesDto } from '../dtos/update-seller-operation-capabilities.dto';
import { VerifySellerFormDataDto } from '../dtos/verify-seller-form-data.dto';

export function ApiInviteTeamMembers() {
  return applyDecorators(
    ApiOperation({
      summary: 'Invite seller team members',
      description:
        'Allows an authenticated seller to send invitations to team members who will join their seller account. Returns the result of the invitation process including sent invite details.',
    }),
    ApiOkResponse({ type: InviteSellerTeamMembersResponseDto }),
  );
}

export function ApiUpsertSellerBusiness() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create or update seller business profile',
      description:
        'Allows an authenticated seller to create or update their business information during onboarding. Returns the upserted seller business record.',
    }),
    ApiOkResponse({ type: UpsertSellerBusinessResponseDto }),
  );
}

export function ApiUpdateSellerOperations() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update seller operations information',
      description:
        'Allows an authenticated seller to update their operational details such as working hours and handling procedures. Returns the updated seller operations record.',
    }),
    ApiOkResponse({ type: UpdateSellerOperationsResponseDto }),
  );
}

export function ApiUpdateSellerStorageTypes() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update seller supported storage types',
      description:
        'Deprecated alias. Use `PUT /seller/operation_capabilities` instead. Updates the types of storage the seller offers (cold, dry, bonded, etc.).',
    }),
    ApiOkResponse({ type: UpdateSellerOperationCapabilitiesResponseDto }),
  );
}

export function ApiUpdateSellerServices() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update seller offered services',
      description:
        'Deprecated alias. Use `PUT /seller/operation_capabilities` instead. Updates the ancillary services provided (loading, packaging, inventory management, etc.).',
    }),
    ApiOkResponse({ type: UpdateSellerOperationCapabilitiesResponseDto }),
  );
}

export function ApiUpdateSellerOperationCapabilities() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update seller operation capabilities',
      description:
        'Allows an authenticated seller to update supported storage types and offered services. Returns the updated seller operation capabilities record.',
    }),
    ApiBody({ type: UpdateSellerOperationCapabilitiesDto }),
    ApiOkResponse({ type: UpdateSellerOperationCapabilitiesResponseDto }),
  );
}

export function ApiVerifySeller() {
  return applyDecorators(
    ApiOperation({
      summary: 'Submit seller identity and business verification',
      description:
        'Allows an authenticated seller to submit verification documents including iqama image, commercial registration, insurance certification, and optionally a visa image. Accepts multipart/form-data and returns the verification status.',
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({ type: VerifySellerFormDataDto }),
    ApiOkResponse({ type: VerifySellerResponseDto }),
  );
}
