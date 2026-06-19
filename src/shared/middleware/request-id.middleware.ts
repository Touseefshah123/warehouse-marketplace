import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

const HEADER = 'x-request-id';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const incoming = req.header(HEADER);
    const id = incoming && incoming.length <= 128 ? incoming : randomUUID();
    (req as Request & { id?: string }).id = id;
    res.setHeader(HEADER, id);
    next();
  }
}
