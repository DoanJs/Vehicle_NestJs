import { UserEntity } from '../entities/user.entity';
import { UserModel } from '../models/user.model';

export class UserMapper {
  static toModel(entity: UserEntity): UserModel {
    return {
      id: entity.id,
      fullName: entity.fullName,
      shortName: entity.shortName,
      email: entity.email,
      password: entity.password,
      phone: entity.phone,
      avatar: entity.avatar,
      birth: entity.birth,
      role: entity.role,
      position: entity.position,
    };
  }

  static toModels(entities: UserEntity[]): UserModel[] {
    return entities.map((e) => this.toModel(e));
  }
}