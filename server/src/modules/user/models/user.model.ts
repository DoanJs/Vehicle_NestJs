import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class UserModel {
  @Field(() => Int)
  id: number;

  @Field()
  fullName: string;

  @Field()
  shortName: string;

  @Field()
  email: string;

  @Field()
  password?: string;

  @Field()
  phone: string;

  @Field()
  avatar: string;

  @Field()
  birth: string;

  @Field()
  role: string;

  @Field()
  position: string;
}