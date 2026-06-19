import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BuyerService } from './services/buyer.service';
import { BuyerController } from './buyer.controller';

import { UserEntity } from '../../entities/users/user.entity';
import { BuyerEntity } from '../../entities/buyer/buyer.entity';
import { BuyerStorageTypePreferencesEntity } from '../../entities/buyer/buyer-storage-type-preferences.entity';
import { IqamaHolderEntity } from '../../entities/users/iqama-holder.entity';
import { VisaHolderEntity } from '../../entities/users/visa-holder.entity';
import { BusinessEntity } from '../../entities/business/business.entity';
import { SellerEntity } from '../../entities/seller/seller.entity';
import { BusinessTeamMemberEntity } from '../../entities/buyer/business-team-member.entity';
import { VerificationUserService } from '../common/verifcation-users.service';
import { CitizenHolderEntity } from '../../entities/users/citzen-holder.entity';
import { FileService } from '../common/files.service';
import { CloudinaryService } from '../common/cloudinary.service';
import { UserOnboardingService } from '../common/user-onBoarding.service';
import { WatchlistEntity } from '../../entities/buyer/watch-list.entity';
import { BuyerTeamMemberService } from './services/invite-team.service';
import { VerifyBuyerService } from './services/buyer-verify.service';
import { TransactionService } from '../common/transaction-manager.service';
import { UserModule } from '../users/user.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      BuyerEntity,
      BuyerStorageTypePreferencesEntity,
      IqamaHolderEntity,
      VisaHolderEntity,
      BusinessEntity,
      SellerEntity,
      BusinessTeamMemberEntity,
      CitizenHolderEntity,
      WatchlistEntity,
    ]),
    UserModule,
    AuthModule,
  ],
  providers: [
    BuyerService,
    BuyerTeamMemberService,
    VerificationUserService,
    FileService,
    CloudinaryService,
    UserOnboardingService,
    VerifyBuyerService,
    TransactionService,
  ],
  controllers: [BuyerController],
  exports: [BuyerService, FileService, UserOnboardingService],
})
export class BuyerModule {}
