import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';
export interface Buyer {
  id: string;
  ownerId: string;
  type: string;
  preferredCity?: string;
}
export interface BusinessResponse {
  businessId: string;
  buyerId: string; // keep required
  legalName?: string | null;
  type?: string | null;
  country?: string | null;
  registrationNumber?: string | null;
  vatNumber?: string | null;
  websiteUrl?: string | null;
  updatedAt: Date;
  onbaordingType?: string | null; // now can be undefined
  onboardingStep?: number;
  isProfileComplete?: boolean;
}
export interface BuyerPreferences {
  buyerId: string;
  preferredStorageType?: PreferredStorageType | null;
  preferredSearchRange?: number | null;
  preferredCity?: string | null;

  onbaordingType?: string | null;
  onboardingStep?: number;
  isProfileComplete?: boolean;
}
export interface IInviteTeamMembersResponse {
  buyerId: string;
  businessId: string;
  invitedCount: number;
  members: { id: string; userId: string | null; email: string }[];
  onbaordingType?: string | null;
  onboardingStep?: number;
  isProfileComplete?: boolean;
}

export interface VerifyUser {
  buyerId: string;

  // Optional IDs depending on user type
  iqamaId?: string;
  passportNumber?: string;
  visaNumber?: string;
  citizenId?: string;

  // Document URLs after uploading
  documentUrl?: string;
  tradeLicenceUrl?: string;
  visaImageUrl?: string;

  // Onboarding status
  onbaordingType?: string | null;
  onboardingStep?: number;
  isProfileComplete?: boolean;
}
