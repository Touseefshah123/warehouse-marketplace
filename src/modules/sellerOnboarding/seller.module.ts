import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SellerService } from './services/seller.service';
import { SellerController } from './seller.controller';
import { UserEntity } from '../../entities/users/user.entity';
import { IqamaHolderEntity } from '../../entities/users/iqama-holder.entity';
import { VisaHolderEntity } from '../../entities/users/visa-holder.entity';
import { CitizenHolderEntity } from '../../entities/users/citzen-holder.entity';
import { BusinessEntity } from '../../entities/business/business.entity';
import { SellerEntity } from '../../entities/seller/seller.entity';
import { SellerStorageTypesEntity } from '../../entities/seller/seller-storage-types.entity';
import { SellerServicesEntity } from '../../entities/seller/seller-services.entity';
import { SellerTeamMemberEntity } from '../../entities/seller/seller-team-member.entity';
import { BuyerEntity } from '../../entities/buyer/buyer.entity';
import { VerificationUserService } from '../common/verifcation-users.service';
import { FileService } from '../common/files.service';
import { CloudinaryService } from '../common/cloudinary.service';
import { UserOnboardingService } from '../common/user-onBoarding.service';
import { InviteTeamService } from './services/invite-team.service';
import { SellerVerifyService } from './services/seller-verify.service';
import { SellerCapabiltiesService } from './services/seller-capabilities.service';
import { TransactionService } from '../common/transaction-manager.service';
import { UserModule } from '../users/user.module';
import { AuthModule } from '../auth/auth.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      IqamaHolderEntity,
      VisaHolderEntity,
      CitizenHolderEntity,
      BusinessEntity,
      SellerEntity,
      SellerStorageTypesEntity,
      SellerServicesEntity,
      SellerTeamMemberEntity,
      BuyerEntity,
    ]),
    UserModule,
    AuthModule,
  ],
  providers: [
    SellerService,
    VerificationUserService,
    FileService,
    CloudinaryService,
    UserOnboardingService,
    InviteTeamService,
    SellerVerifyService,
    SellerCapabiltiesService,
    TransactionService,
  ],
  controllers: [SellerController],
  exports: [
    SellerService,
    FileService,
    UserOnboardingService,
    InviteTeamService,
    SellerVerifyService,
    SellerCapabiltiesService,
  ],
})
export class SellerModule {}
