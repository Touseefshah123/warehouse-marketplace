import {
  Controller,
  Post,
  Put,
  Body,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SellerService } from './services/seller.service';
import { CurrentUserId } from '../../decorators/current-user-id.decorator';
import { multerOptions } from '../../config/cloudinary.config';
import { CreateBusinessInfoDto } from './dtos/businessinfo.dto';
import { UpdateSellerOperationsDto } from './dtos/update-seller-operations.dto';
import { UpdateSellerOperationCapabilitiesDto } from './dtos/update-seller-operation-capabilities.dto';
import { VerifySellerDto } from './dtos/verify-seller.dto';
import { InviteSellerTeamMembersDto } from './dtos/invite-seller-team-members.dto';
import { UpdateSellerTeamMemberRoleDto } from './dtos/update-team-member-role.dto';
import { InviteTeamService } from './services/invite-team.service';
import { SellerVerifyService } from './services/seller-verify.service';
import { SellerCapabiltiesService } from './services/seller-capabilities.service';
import { UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../.././guard';
import { Roles } from '../../decorators/roles.decorator';
import { UserRole } from '../../constants/enums/user-role.enum';
import {
  ApiInviteTeamMembers,
  ApiUpsertSellerBusiness,
  ApiUpdateSellerOperations,
  ApiUpdateSellerOperationCapabilities,
  ApiVerifySeller,
} from './responses/seller.swagger';

// Onboarding steps are owner-only — team members (UserRole.TEAM) are blocked here
@ApiTags('SellerOnboarding')
@ApiBearerAuth()
@UseGuards(ClerkAuthGuard)
@Roles(UserRole.SELLER)
@Controller('seller')
export class SellerController {
  constructor(
    private readonly sellerService: SellerService,
    private readonly InviteTeamService: InviteTeamService,
    private readonly sellerVerifyService: SellerVerifyService,
    private readonly sellerCapbilitiesService: SellerCapabiltiesService,
  ) {}

  @Post('invite-team-members')
  @ApiInviteTeamMembers()
  inviteTeamMembers(
    @CurrentUserId() userId: string,
    @Body() dto: InviteSellerTeamMembersDto,
  ) {
    return this.InviteTeamService.inviteTeamMembers(userId, dto);
  }

  @Put('team-member-role')
  updateTeamMemberRole(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateSellerTeamMemberRoleDto,
  ) {
    return this.InviteTeamService.updateTeamMemberRole(userId, dto);
  }

  @Post('business-info')
  @ApiUpsertSellerBusiness()
  upsertSellerBusiness(
    @CurrentUserId() userId: string,
    @Body() dto: CreateBusinessInfoDto,
  ) {
    return this.sellerService.upsertSellerBusiness(userId, dto);
  }

  @Put('operations')
  @ApiUpdateSellerOperations()
  updateSellerOperations(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateSellerOperationsDto,
  ) {
    return this.sellerService.updateSellerOperations(userId, dto);
  }

  @Put('operation_capabilities')
  @ApiUpdateSellerOperationCapabilities()
  updateSellerOperationCapabilities(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateSellerOperationCapabilitiesDto,
  ) {
    return this.sellerCapbilitiesService.updateSellerOperationCapabilities(
      userId,
      dto,
    );
  }

  @Put('verify')
  @ApiVerifySeller()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'iqamaImage', maxCount: 1 },
        { name: 'commercialRegistration', maxCount: 1 },
        { name: 'insuranceCertification', maxCount: 1 },
        { name: 'visaImage', maxCount: 1 },
      ],
      multerOptions,
    ),
  )
  verifySeller(
    @CurrentUserId() userId: string,
    @Body() dto: VerifySellerDto,
    @UploadedFiles()
    files: {
      iqamaImage?: Express.Multer.File[];
      commercialRegistration?: Express.Multer.File[];
      insuranceCertification?: Express.Multer.File[];
      visaImage?: Express.Multer.File[];
    },
  ) {
    return this.sellerVerifyService.verifySeller(userId, dto, files);
  }
}
