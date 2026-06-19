import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error_code = 'INTERNAL_SERVER_ERROR';
    let extra: Record<string, unknown> = {};

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
        error_code = 'HTTP_ERROR';
      } else if (res && typeof res === 'object') {
        const {
          message: msg,
          statusCode,
          error_code: code,
          status: _status,
          ...rest
        } = res as Record<string, unknown>;

        if (msg) message = msg as string | string[];

        if (Array.isArray(msg)) {
          error_code = 'VALIDATION_ERROR';
        } else {
          error_code = (code as string) ?? 'HTTP_ERROR';
        }

        extra = rest;
      }
    } else if (exception instanceof QueryFailedError) {
      status = HttpStatus.BAD_REQUEST;
      const err = exception as QueryFailedError & { detail?: string };
      message = err.detail || 'Database query failed';
      error_code = 'DATABASE_ERROR';
    }

    if (status >= 500) {
      const requestId = (request as { id?: string }).id;
      this.logger.error(
        `${requestId ? `[${requestId}] ` : ''}${request.method} ${request.url} → ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(status).json({
      status,
      error_code,
      message,
      ...extra,
    });
  }
}
