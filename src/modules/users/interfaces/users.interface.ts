import {
  BuyerTypes,
  UserTypes,
} from '../../../constants/enums/buyer-types.enum';
import { UserEntity } from '../../../entities/users/user.entity';

import { UserRole } from '../../../constants/enums/user-role.enum';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { IndividualType } from 'src/constants/enums/individual-type.enum';
export interface IAdminUser {
  clerkUserId: string;
  role: 'ADMIN';
  isVerified: boolean;
}
export interface BuyerResponse {
  id: string;
  type: BuyerTypes;
  ownerId: string;
  owner: UserEntity;
  preferredSearchRange?: number | null;
  preferredCity?: string | null;
  createdAt: Date;
  updatedAt: Date;
  businessId?: string | null;
  storageTypePreferenceIds?: string[];
}
export interface userResponse {
  id: string;
  fName?: string | null;
  lName?: string | null;
  email: string;
  isProfileCompleted: boolean;
  type?: IndividualType | null;
  isVerified: boolean;
  clerkUserId: string;
}
export interface PaginationQuery {
  page?: number;
  limit?: number;
}
export interface PaginatedUsersResponse {
  data: userResponse[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
export interface verifyUsers {
  id: string;
  clerkUserId: string;
  isVerified: boolean;
}
export interface RoleCheckResponse {
  role: string;
}
export interface SellerResponse {
  id: string;
  ownerId: string;
  owner: UserEntity;
  businessId?: string | null;
  operatorType?: string | null;
  numberOfYearsInOperation?: number | null;
  numberOfFacilities?: number | null;
  insuranceCertificationImageUrl?: string | null;
  commercialRegistrationImageUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export interface IUserStatusResponse {
  clerkUserId: string;
  fName: string;
  lName: string;
  email: string;
  role: UserRole;
  type?: IndividualType | null;
  isVerified: boolean | null;
  isProfileComplete: boolean;
  onboardingStep: number;
  onboardingType: string | null;
}

export interface IReviewerInfo {
  fName: string;
  lName: string;
  email: string;
}

export interface IUserListingSocketInfo {
  clerkUserId: string;
  location: string;
  storageType: PreferredStorageType;
}

export interface IUserListingSocketInfoRaw {
  clerkUserId: string;
  location: string;
  storageType: string;
}
