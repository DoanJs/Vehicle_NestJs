import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class SubmitBorrowRequestResponse {
  @Field(() => Boolean)
  success: boolean;

  @Field(() => String)
  message: string;

  @Field(() => Number, { nullable: true })
  requestId?: number;
}
