import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../entities/users/user.entity';
import { UserRole } from '../constants/enums/user-role.enum';
import { IndividualType } from '../constants/enums/individual-type.enum';
import { ConfigService } from '@nestjs/config';
import { ClerkService } from '../modules/auth/services/clerk.service';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userRepo = app.get<Repository<UserEntity>>(
    getRepositoryToken(UserEntity),
  );
  const configService = app.get(ConfigService);
  const clerkService = app.get(ClerkService);

  const adminEmail = configService.getOrThrow<string>('ADMIN_EMAIL');
  const adminPassword = configService.getOrThrow<string>('ADMIN_PASSWORD');

  const existing = await userRepo.findOne({ where: { email: adminEmail } });
  if (existing) {
    console.log('Admin user already exists — skipping.');
    await app.close();
    return;
  }

  const clerkUser = await clerkService.createUser({
    email: adminEmail,
    password: adminPassword,
  });

  const admin = userRepo.create({
    fName: 'Admin',
    lName: 'User',
    email: adminEmail,
    clerkUserId: clerkUser.id,
    role: UserRole.ADMIN,
    type: IndividualType.SAUDI_CITIZEN,
    termsAccepted: true,
    isProfileComplete: true,
    isVerified: true,
  });

  await userRepo.save(admin);
  console.log(`Admin created: ${adminEmail}`);

  await app.close();
}

seed().catch((err) => {
  console.error('Seeder failed:', err);
  process.exit(1);
});
