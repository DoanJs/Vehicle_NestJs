import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserInput } from './inputs/create-user.input';
import { UpdateUserInput } from './inputs/update-user.input';
import { UserEntity } from './entities/user.entity';
import { UserModel } from './models/user.model';
import { Role } from '../auth/authorization/role.enum';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async findAll(): Promise<UserEntity[]> {
    return this.userRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<UserEntity> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return user;
  }

  async create(input: CreateUserInput): Promise<UserEntity> {
    const existingUser = await this.userRepository.findOne({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new ConflictException(`Email "${input.email}" already exists`);
    }

    const user = this.userRepository.create({
      fullName: input.fullName,
      shortName: input.shortName,
      email: input.email,
      phone: input.phone,
      avatar: input.avatar ?? '',
      birth: input.birth,
      role: input.role as Role,
      position: input.position,
    });

    return this.userRepository.save(user);
  }

  async update(input: UpdateUserInput): Promise<UserEntity> {
    const user = await this.userRepository.findOne({
      where: { id: input.id },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${input.id} not found`);
    }

    if (input.email && input.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: input.email },
      });

      if (existingUser && existingUser.id !== input.id) {
        throw new ConflictException(`Email "${input.email}" already exists`);
      }
    }

    Object.assign(user, {
      fullName: input.fullName ?? user.fullName,
      shortName: input.shortName ?? user.shortName,
      email: input.email ?? user.email,
      phone: input.phone ?? user.phone,
      avatar: input.avatar ?? user.avatar,
      birth: input.birth ?? user.birth,
      role: input.role ?? user.role,
      position: input.position ?? user.position,
    });

    return this.userRepository.save(user);
  }

  async delete(id: number): Promise<boolean> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    const result = await this.userRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return true;
  }
}
