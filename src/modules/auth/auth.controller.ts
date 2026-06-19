import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  Headers,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { ApiExtraModels, ApiTags } from '@nestjs/swagger';
import {
  SignupResponseDto,
  ExistingUserResponseDto,
} from './responses/dtos/signUp.response.dto';

import { SignupDto } from './dtos/signup.dto';
import {
  LoginDto,
  LoginResponseDto,
  RoleCheckResponseDto,
} from './dtos/login.dto';
import { AuthService } from './services/auth.service';
import { SkipAuth } from '../../decorators/auth.skip';
import { ApiLogin, ApiSignup } from './responses/auth.swagger';

@ApiTags('auth')
@ApiExtraModels(
  SignupResponseDto,
  ExistingUserResponseDto,
  LoginResponseDto,
  RoleCheckResponseDto,
)
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  private getAuthCookie() {
    const environment = this.configService.get<string>('appConfig.environment');
    const isProduction = environment === 'production';

    const sameSite =
      (this.configService.get<string>('COOKIE_SAMESITE') as
        | 'lax'
        | 'none'
        | 'strict'
        | undefined) ?? (isProduction ? 'none' : 'lax');

    const secure =
      this.configService.get<boolean>('COOKIE_SECURE') ?? isProduction;

    if (sameSite === 'none' && !secure) {
      throw new Error(
        'Invalid cookie config: COOKIE_SAMESITE=none requires COOKIE_SECURE=true',
      );
    }

    return {
      httpOnly: true,
      secure,
      sameSite,
      domain: this.configService.get<string>('COOKIE_DOMAIN') ?? undefined,
      maxAge: 24 * 60 * 60 * 1000,
    } as const;
  }

  @Post('signup/:userType')
  @SkipAuth()
  @ApiSignup()
  async signup(
    @Param('userType') userType: string,
    @Body() dto: SignupDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.signup(dto, userType);
    if ('token' in result && result.token) {
      res.cookie('token', result.token, this.getAuthCookie());
    }
    return result;
  }
  @Post('login')
  @SkipAuth()
  @ApiLogin()
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto);
    if (result?.signInToken) {
      const cookieOptions = this.getAuthCookie();
      res.cookie('token', result.signInToken, cookieOptions);
      res.cookie('__session', result.signInToken, cookieOptions);
    }
    return result;
  }
}
