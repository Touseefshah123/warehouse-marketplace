import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BuyerEntity } from '../../entities/buyer/buyer.entity';
import { SellerEntity } from '../../entities/seller/seller.entity';
import { UserEntity } from '../../entities/users/user.entity';
import { SellerTeamMemberEntity } from '../../entities/seller/seller-team-member.entity';
import { BusinessTeamMemberEntity } from '../../entities/buyer/business-team-member.entity';
import { BusinessEntity } from '../../entities/business/business.entity';
import { AuthModule } from '../auth/auth.module';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { PaginationService } from '../common/pagination.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      BuyerEntity,
      SellerEntity,
      SellerTeamMemberEntity,
      BusinessTeamMemberEntity,
      BusinessEntity,
    ]),
    AuthModule,
  ],
  providers: [UserService, PaginationService],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
