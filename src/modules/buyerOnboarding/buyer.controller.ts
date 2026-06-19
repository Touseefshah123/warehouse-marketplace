import {
  Controller,
  Post,
  Put,
  Body,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiExtraModels, ApiTags } from '@nestjs/swagger';
import { BuyerService } from './services/buyer.service';
import { VerifyUserDto } from './dtos/verify-user.dto';
import { UpdateBuyerPreferencesDto } from './dtos/update-buyer-preferences.dto';
import { CurrentUserId } from '../../decorators/current-user-id.decorator';
import { multerOptions } from '../../config/cloudinary.config';
import { CreateBusinessInfoSDto } from './dtos/businessinfo.dto';
import { InviteBusinessTeamMembersDto } from './dtos/invite-business-team-members.dto';
import { UpdateBuyerTeamMemberRoleDto } from './dtos/update-team-member-role.dto';
import {
  SignupResponseDto,
  ExistingUserResponseDto,
} from './responses/dtos/signup.response.dto';
import { UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../.././guard';
import { Roles } from '../../decorators/roles.decorator';
import { UserRole } from '../../constants/enums/user-role.enum';

import { BuyerTeamMemberService } from './services/invite-team.service';
import { VerifyBuyerService } from './services/buyer-verify.service';
import {
  ApiUpdateBusinessInfo,
  ApiCreateBuyerPreferences,
  ApiInviteTeamMembers,
  ApiVerifyUser,
} from './responses/buyer.swagger';

// Onboarding steps are owner-only — team members (UserRole.TEAM) are blocked here
@ApiTags('BuyerOnboarding')
@ApiBearerAuth()
@UseGuards(ClerkAuthGuard)
@Roles(UserRole.BUYER)
@ApiExtraModels(SignupResponseDto, ExistingUserResponseDto)
@Controller('buyer')
export class BuyerController {
  constructor(
    private readonly buyerService: BuyerService,
    private readonly teamMemberService: BuyerTeamMemberService,
    private readonly verifyBuyerService: VerifyBuyerService,
  ) {}

  @Put('business_info')
  @ApiUpdateBusinessInfo()
  updateBusinessInfo(
    @CurrentUserId() userId: string,
    @Body() dto: CreateBusinessInfoSDto,
  ) {
    return this.buyerService.updateBusinessInfo(userId, dto);
  }

  @Post('buyer_preferences')
  @ApiCreateBuyerPreferences()
  createBuyerPreferences(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateBuyerPreferencesDto,
  ) {
    return this.buyerService.createBuyerPreferences(userId, dto);
  }

  @Post('team_members')
  @ApiInviteTeamMembers()
  inviteTeamMembers(
    @CurrentUserId() userId: string,
    @Body() dto: InviteBusinessTeamMembersDto,
  ) {
    return this.teamMemberService.inviteTeamMembers(userId, dto);
  }

  @Put('team-member-role')
  updateTeamMemberRole(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateBuyerTeamMemberRoleDto,
  ) {
    return this.teamMemberService.updateTeamMemberRole(userId, dto);
  }

  @Post('verify')
  @ApiVerifyUser()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'document', maxCount: 1 },
        { name: 'visaImage', maxCount: 1 },
        { name: 'tradeLicence', maxCount: 1 },
      ],
      multerOptions,
    ),
  )
  verifyUser(
    @CurrentUserId() userId: string,
    @Body() dto: VerifyUserDto,
    @UploadedFiles()
    files: {
      document?: Express.Multer.File[];
      visaImage?: Express.Multer.File[];
      tradeLicence?: Express.Multer.File[];
    },
  ) {
    const document = files.document?.[0];
    if (!document) {
      throw new BadRequestException('Document image is required');
    }
    const visaImage = files.visaImage?.[0] ?? null;
    const tradeLicence = files.tradeLicence?.[0] ?? null;
    return this.verifyBuyerService.verifyUser(
      userId,
      dto,
      document,
      tradeLicence,
      visaImage,
    );
  }
}
