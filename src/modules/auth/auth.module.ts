import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from './services/auth.service';
import { AuthController } from './auth.controller';
import { ClerkService } from './services/clerk.service';
import { UserEntity } from '../../entities/users/user.entity';
import { ClerkHelper } from './services/clerk-helper.service';
@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  providers: [AuthService, ClerkService, ClerkHelper],
  controllers: [AuthController],
  exports: [AuthService, ClerkService,ClerkHelper],
})
export class AuthModule {}
