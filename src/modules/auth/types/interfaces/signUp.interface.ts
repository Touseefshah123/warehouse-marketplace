export interface BaseSignup {
  userId: string;
  clerkUserId: string;
  fName: string;
  lName: string;
  email: string;
  legalStatus: string | null;
   role: string;  
  userType: string;
  onboardingType: string;
  onboardingStep: number;
  isProfileComplete: boolean;
  signInToken?: string;
}

export interface IndividualSignupResponse extends BaseSignup {
  buyerId: string;
}

export interface BusinessSignupResponse extends BaseSignup {
  buyerId: string;
  businessId: string;
}

export interface SellerSignupResponse extends BaseSignup {
  sellerId: string;
}

export interface ExistingUserResponse {
  userId: string;
  clerkUserId: string;
  role: string;
  isProfileComplete: boolean;
  onboardingType: string;
  onboardingStep: number;
  buyerId?: string;
  sellerId?: string;
  token?: string;
}

export interface TeamMemberSignupResponse extends BaseSignup {
  teamMemberId: string;
  businessId: string;
}

export type SignupResponse =
  | IndividualSignupResponse
  | BusinessSignupResponse
  | SellerSignupResponse
  | TeamMemberSignupResponse;
