import { Args, ID, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UserModel } from './models/user.model';
import { UserService } from './user.service';
import { UserMapper } from './mappers/user.mapper';
import { CreateUserInput } from './inputs/create-user.input';
import { UpdateUserInput } from './inputs/update-user.input';

@Resolver(() => UserModel)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => [UserModel], { name: 'users' })
  async users(): Promise<UserModel[]> {
    const entities = await this.userService.findAll();
    return UserMapper.toModels(entities);
  }

  @Query(() => UserModel, { name: 'user' })
  async user(@Args('id', { type: () => Int }) id: number): Promise<UserModel> {
    const entity = await this.userService.findOne(id);
    return UserMapper.toModel(entity);
  }

  @Mutation(() => UserModel)
  async createUser(@Args('input') input: CreateUserInput): Promise<UserModel> {
    const entity = await this.userService.create(input);
    return UserMapper.toModel(entity);
  }

  @Mutation(() => UserModel)
  async updateUser(@Args('input') input: UpdateUserInput): Promise<UserModel> {
    const entity = await this.userService.update(input);
    return UserMapper.toModel(entity);
  }

  @Mutation(() => Boolean, { name: 'deleteUser' })
  async deleteUser(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<boolean> {
    return this.userService.delete(id);
  }
}
