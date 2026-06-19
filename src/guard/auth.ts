import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { verifyToken } from '@clerk/backend';
import { IS_SKIP_AUTH, ROLES_KEY } from '../constants/variables';
import { UserEntity } from '../entities/users/user.entity';
import { UserRole } from '../constants/enums/user-role.enum';

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  private readonly clerkSecretKey: string;

  constructor(
    private reflector: Reflector,
    private configService: ConfigService,
    private dataSource: DataSource,
  ) {
    this.clerkSecretKey =
      this.configService.getOrThrow<string>('CLERK_SECRET_KEY');
  }
  private extractToken(request: any): string | null {
    const cookieToken =
      request.cookies?.['__session'] ??
      request.cookies?.['token'] ??
      request.cookies?.['clerk_token'];

    if (cookieToken) {
      return cookieToken;
    }

    // // 2) Fallback to Authorization header
    // const authHeader = request.headers?.authorization;
    // if (authHeader?.startsWith('Bearer ')) {
    //   return authHeader.split(' ')[1] ?? null;
    // }

    return null;
  }
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isSkipAuth = this.reflector.getAllAndOverride<boolean>(IS_SKIP_AUTH, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isSkipAuth) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Authentication token is required');
    }

    try {
      const payload = await verifyToken(token, {
        secretKey: this.clerkSecretKey,
      });

      if (!payload?.sub) {
        throw new UnauthorizedException('Invalid token payload');
      }
      const user = await this.dataSource.getRepository(UserEntity).findOneBy({
        clerkUserId: payload.sub,
      });

      if (!user) throw new UnauthorizedException('User not found');

      request.user = payload;
      request.userId = payload.sub;
      request.role = user.role;

      const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
        ROLES_KEY,
        [context.getHandler(), context.getClass()],
      );
      if (requiredRoles?.length && !requiredRoles.includes(user.role)) {
        throw new ForbiddenException('Insufficient role');
      }

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) throw error;
      if (error instanceof UnauthorizedException) throw error;

      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
