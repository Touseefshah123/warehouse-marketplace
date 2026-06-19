export interface SellerOperations {
  sellerId: string;

  operatorType?: string | null;

  numberOfYearsInOperation?: number | null;

  numberOfFacilities?: number | null;

  updatedAt: Date | null;

  onbaordingType?: string | null; // ✅ allow null

  onboardingStep: number;

  isProfileComplete: boolean;
}
export interface SellerBusiness {
  businessId: string;
  sellerId: string;

  legalName?: string | null;
  type?: string | null;
  country?: string | null;
  registrationNumber?: string | null;

  onboardingStep: number;
  isProfileComplete: boolean;
}
export interface SellerCapabilities {
  sellerId: string;
  storageTypes: string[];
  services: string[];

  onbaordingType?: string | null;
  onboardingStep: number;
  isProfileComplete: boolean;
}
export interface SellerServices {
  sellerId: string;
  services: string[];

  updatedAt: Date | null;
}
export interface SellerStorage {
  sellerId: string;
  storageType: string;
  updatedAt: Date | null;
}
export interface SellerVerification {
  sellerId: string;

  citizenId?: string;

  iqamaNumber?: string;

  visaNumber?: string;
}

export interface IInviteSellerTeamMembersResponse {
  sellerId: string;
  businessId: string;
  invitedCount: number;
  members: { id: string; userId: string | null; email: string }[];
  onbaordingType?: string | null;
  onboardingStep: number;
  isProfileComplete: boolean;
}
