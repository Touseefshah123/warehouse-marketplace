import { Injectable, HttpStatus } from '@nestjs/common';
export {
  BuyerIndividualSteps,
  BuyerBusinessSteps,
  SellerSteps,
} from '../../constants/enums/onboarding-steps.enum';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from '../../entities/users/user.entity';
import { BuyerTypes } from '../../constants/enums/buyer-types.enum';

import { AppException } from '../.././exceptions/app.exception';
interface OnboardingOptions {
  complete?: boolean;
  repo?: Repository<UserEntity>;
  expectedStep?: number;
}

@Injectable()
export class UserOnboardingService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  private StepIncrement(
    user: UserEntity,
    { complete = false, repo, expectedStep }: OnboardingOptions,
  ): { user: UserEntity; repo?: Repository<UserEntity>; changed: boolean } {
    let changed = false;

    if (user.onboardingStep === undefined || user.onboardingStep === null) {
      user.onboardingStep = 1;
      changed = true;
    }

    if (expectedStep !== undefined && user.onboardingStep < expectedStep) {
      throw new AppException(
        'STEP_NOT_COMPLETE',
        `Complete step ${user.onboardingStep} before proceeding to step ${expectedStep}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const isReEditing =
      expectedStep !== undefined && user.onboardingStep > expectedStep;

    if (!isReEditing) {
      if (complete) {
        if (!user.isProfileComplete) {
          user.onboardingStep += 1;
          user.isProfileComplete = true;
          changed = true;
        }
      } else if (!user.isProfileComplete) {
        user.onboardingStep += 1;
        changed = true;
      }
    } else {
      changed = true;
    }

    return { user, repo, changed };
  }

  async advanceBuyerOnboarding(
    user: UserEntity,
    flow: BuyerTypes,
    options: OnboardingOptions = {},
  ): Promise<UserEntity> {
    let changed = false;

    if (user.onboardingType !== flow) {
      user.onboardingType = flow;
      changed = true;
    }

    const result = this.StepIncrement(user, options);
    changed = changed || result.changed;

    if (changed) {
      return (options.repo ?? this.userRepository).save(user);
    }

    return user;
  }

  async advanceSellerOnboarding(
    user: UserEntity,
    options: OnboardingOptions = {},
  ): Promise<UserEntity> {
    const { user: updatedUser, changed } = this.StepIncrement(user, options);

    if (changed) {
      return (options.repo ?? this.userRepository).save(updatedUser);
    }

    return updatedUser;
  }
}
