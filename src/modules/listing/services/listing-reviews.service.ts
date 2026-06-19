import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { AppException } from '../../../exceptions/app.exception';
import { PaginationService } from '../../common/pagination.service';
import { ListingReviews } from '../../../entities/seller/listing-reviews.entity';
import { UserService } from '../../../modules/users/user.service';
import { CreateListingReviewDto } from '../dtos/rating.dto';
import { ListingReviewResponse } from '../types/interfaces/response-interface';
import { PaginationDto } from '../dtos/listingPagination.dto';
import { ListingHelperService } from './listing-helper.service';

@Injectable()
export class ListingReviewsService {
  constructor(
    @InjectRepository(ListingReviews)
    private readonly listingReviewRepo: Repository<ListingReviews>,
    private readonly pagination: PaginationService,
    private readonly userService: UserService,
    private readonly listingHelper: ListingHelperService,
  ) {}

  async createRating(
    userId: string,
    listingId: string,
    dto: CreateListingReviewDto,
  ): Promise<ListingReviewResponse> {
    const buyer = await this.userService.getBuyerContext(userId);
    await this.listingHelper.verifyListingById(listingId);

    const review = this.listingReviewRepo.create({
      listingId,
      buyerId: buyer.id,
      rating: dto.rating,
      descriptions: dto.description ?? '',
    });
    let saved: typeof review & { id: string; createdAt: Date; updatedAt: Date };
    try {
      saved = await this.listingReviewRepo.save(review);
    } catch (err) {
      if (err instanceof QueryFailedError && (err as any).code === '23505') {
        throw new AppException(
          'REVIEW_ALREADY_EXISTS',
          'You have already reviewed this listing',
          HttpStatus.CONFLICT,
        );
      }
      throw err;
    }

    return {
      id: saved.id,
      buyerId: saved.buyerId,
      listingId: saved.listingId,
      description: saved.descriptions,
      rating: saved.rating,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  async getReviews(listingId: string, query: PaginationDto) {
    const { page, limit, skip } = this.pagination.getPagination(query);

    const [[reviews, total], avgRow] = await Promise.all([
      this.listingReviewRepo.findAndCount({
        where: { listingId },
        relations: { buyer: { owner: true } },
        order: { createdAt: 'DESC' },
        skip,
        take: limit,
      }),
      this.listingReviewRepo
        .createQueryBuilder('r')
        .select('AVG(r.rating)', 'avg')
        .where('r.listingId = :listingId', { listingId })
        .getRawOne<{ avg: string | null }>(),
    ]);

    const averageRating = avgRow?.avg
      ? parseFloat(Number(avgRow.avg).toFixed(2))
      : null;

    const items = reviews.map((r) => ({
      id: r.id,
      listingId: r.listingId,
      rating: r.rating,
      description: r.descriptions,
      createdAt: r.createdAt,
      reviewer: {
        fName: r.buyer?.owner?.fName ?? '',
        lName: r.buyer?.owner?.lName ?? '',
        email: r.buyer?.owner?.email ?? '',
      },
    }));

    return {
      listingId,
      averageRating,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }
}
