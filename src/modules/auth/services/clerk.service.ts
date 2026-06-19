import { Injectable, BadRequestException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppException } from '../../../exceptions/app.exception';

const CLERK_FETCH_TIMEOUT_MS = 10_000;

@Injectable()
export class ClerkService {
  private readonly secretKey: string;
  private readonly apiBaseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.secretKey = this.configService.getOrThrow<string>('CLERK_SECRET_KEY');
    this.apiBaseUrl =
      this.configService.get<string>('CLERK_API_BASE_URL') ??
      'https://api.clerk.com';
  }

  private clerkUrl(path: string) {
    return new URL(path, this.apiBaseUrl).toString();
  }

  private async clerkFetch(
    url: string,
    init: RequestInit = {},
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      CLERK_FETCH_TIMEOUT_MS,
    );
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        throw new AppException(
          'CLERK_TIMEOUT',
          'Clerk request timed out',
          HttpStatus.GATEWAY_TIMEOUT,
        );
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  getInvitationDefaults() {
    const baseUrl =
      this.configService.get<string>('FRONTEND_BASE_URL') ??
      'http://localhost:8000';
    const signupPath =
      this.configService.get<string>('FRONTEND_SIGNUP_PATH') ?? '/sign-up';
    const redirectUrl = new URL(signupPath, baseUrl).toString();
    const expiresInDays =
      this.configService.get<number>('CLERK_INVITE_EXPIRES_IN_DAYS') ?? 7;
    const notify =
      this.configService.get<boolean>('CLERK_INVITE_NOTIFY') ?? true;

    return { redirectUrl, expiresInDays, notify };
  }

  async createUser(data: {
    email: string;
    password: string;
    publicMetadata?: Record<string, unknown>;
  }) {
    const response = await this.clerkFetch(this.clerkUrl('/v1/users'), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email_address: [data.email],
        password: data.password,
        public_metadata: data.publicMetadata ?? {},
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      const clerkError = error.errors?.[0];
      throw new AppException(
        clerkError?.code ?? 'CLERK_USER_CREATION_FAILED',
        clerkError?.message ?? 'Failed to create user in Clerk',
        HttpStatus.BAD_REQUEST,
      );
    }

    return response.json();
  }

  async deleteUser(clerkUserId: string) {
    await this.clerkFetch(this.clerkUrl(`/v1/users/${clerkUserId}`), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${this.secretKey}` },
    });
  }

  async verifyPassword(clerkUserId: string, password: string) {
    const response = await this.clerkFetch(
      this.clerkUrl(`/v1/users/${clerkUserId}/verify_password`),
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      },
    );

    if (!response.ok) {
      throw new AppException(
        'Invalid password',
        'Invalid password',
        HttpStatus.BAD_REQUEST,
      );
    }

    const result = await response.json();
    if (!result.verified) {
      throw new AppException(
        'INVALID_CREDENTIALS',
        'Invalid credentials',
        HttpStatus.UNAUTHORIZED,
      );
    }

    return result;
  }

  async createSignInToken(clerkUserId: string) {
    const response = await this.clerkFetch(this.clerkUrl('/v1/sign_in_tokens'), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: clerkUserId,
        expires_in_seconds: 2592000,
      }),
    });

    if (!response.ok) {
      throw new AppException(
        'SIGN_IN_TOKEN_FAILED',
        'Failed to create sign-in token',
        HttpStatus.BAD_REQUEST,
      );
    }

    return response.json();
  }

  async createSession(clerkUserId: string): Promise<string> {
    // Step 1: Create a new session for the user
    const sessionRes = await this.clerkFetch(this.clerkUrl('/v1/sessions'), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id: clerkUserId }),
    });

    if (!sessionRes.ok) {
      const err = await sessionRes.json().catch(() => ({}));
      throw new BadRequestException(
        (err as any)?.errors?.[0]?.message || 'Failed to create session',
      );
    }

    const session = await sessionRes.json();

    // Step 2: Mint a session JWT for the created session
    const tokenRes = await this.clerkFetch(
      this.clerkUrl(`/v1/sessions/${session.id}/tokens`),
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ expires_in_seconds: 24 * 60 * 60 }),
      },
    );

    if (!tokenRes.ok) {
      const err = await tokenRes.json().catch(() => ({}));
      throw new BadRequestException(
        (err as any)?.errors?.[0]?.message || 'Failed to mint session token',
      );
    }

    const tokenData = await tokenRes.json();
    const jwt = tokenData?.jwt;
    if (!jwt) throw new BadRequestException('No JWT returned from Clerk');
    return jwt;
  }

  async getUser(clerkUserId: string) {
    const response = await this.clerkFetch(
      this.clerkUrl(`/v1/users/${clerkUserId}`),
      {
        headers: { Authorization: `Bearer ${this.secretKey}` },
      },
    );

    if (!response.ok) {
      throw new AppException(
        'CLERK_GET_USER_FAILED',
        'Failed to get user from Clerk',
        HttpStatus.BAD_REQUEST,
      );
    }

    return response.json();
  }

  async createInvitation(params: {
    emailAddress: string;
    redirectUrl: string;
    publicMetadata?: Record<string, unknown>;
    expiresInDays?: number;
    notify?: boolean;
    ignoreExisting?: boolean;
    templateSlug?: 'invitation' | 'waitlist_invitation';
  }) {
    const response = await this.clerkFetch(this.clerkUrl('/v1/invitations'), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email_address: params.emailAddress,
        redirect_url: params.redirectUrl,
        public_metadata: params.publicMetadata,
        expires_in_days: params.expiresInDays,
        notify: params.notify,
        ignore_existing: params.ignoreExisting,
        template_slug: params.templateSlug,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new AppException(
        'CLERK_INVITATION_FAILED',
        (error as any)?.errors?.[0]?.message ??
          'Failed to create invitation in Clerk',
        HttpStatus.BAD_REQUEST,
      );
    }

    return response.json();
  }

  async revokeInvitation(invitationId: string) {
    const response = await this.clerkFetch(
      this.clerkUrl(`/v1/invitations/${invitationId}/revoke`),
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
      },
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new AppException(
        'CLERK_REVOKE_INVITATION_FAILED',
        (error as any)?.errors?.[0]?.message ??
          'Failed to revoke invitation in Clerk',
        HttpStatus.BAD_REQUEST,
      );
    }

    return response.json();
  }
}
