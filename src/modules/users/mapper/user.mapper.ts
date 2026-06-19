// src/common/mappers/user.mapper.ts
import { UserEntity } from '../../../entities/users/user.entity';
import { userResponse } from '../interfaces/users.interface';

export class UserMapper {
  static mapUserToResponse(user: UserEntity): userResponse {
    return {
      id: user.id,
      fName: user.fName ?? null,
      lName: user.lName ?? null,
      email: user.email,
      clerkUserId: user.clerkUserId,
      type: user.type,
      isVerified: Boolean(user.isVerified),
      isProfileCompleted: Boolean(user.isProfileComplete),
    };
  }

  static mapUsersToResponse(users: UserEntity[]): userResponse[] {
    const data = users.map((user) => UserMapper.mapUserToResponse(user));
    return data;
  }
}
