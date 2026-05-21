import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ApproveBorrowRequestResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}
