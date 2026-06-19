// src/modules/auth/clerk.helper.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyToken } from '@clerk/backend';

@Injectable()
export class ClerkHelper {
  private readonly secretKey: string;

  constructor(private configService: ConfigService) {
    this.secretKey = this.configService.getOrThrow<string>('CLERK_SECRET_KEY');
  }

  async validateClerkToken(token: string) {
    try {
      if (!token) throw new UnauthorizedException('No token provided');
      const verified = await verifyToken(token, { secretKey: this.secretKey });
      if (verified.errors) {
        throw new UnauthorizedException('Invalid or expired Clerk token');
      }
      return verified.data;
    } catch {
      throw new UnauthorizedException('Invalid or expired Clerk token');
    }
  }

  getSecretKey() {
    return this.secretKey;
  }
}
