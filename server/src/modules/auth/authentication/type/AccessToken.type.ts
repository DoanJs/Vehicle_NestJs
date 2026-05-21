// import { Field, ObjectType } from "@nestjs/graphql";

// @ObjectType()
// export class AccessTokenType {
//     @Field()
//     access_token: string
// }

import { Field, ObjectType } from '@nestjs/graphql';
import { UserModel } from '../../../user/models/user.model';

@ObjectType()
export class AccessTokenType {
  @Field()
  access_token: string;

  @Field(() => UserModel)
  user: UserModel;
}