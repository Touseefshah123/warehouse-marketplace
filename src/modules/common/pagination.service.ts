import { Injectable } from '@nestjs/common';

@Injectable()
export class PaginationService {
  constructor() {}

  getPagination(pagination: { page?: number; limit?: number }) {
    const page = Math.max(1, Number(pagination.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(pagination.limit) || 10));
    return { page, limit, skip: (page - 1) * limit };
  }
}
