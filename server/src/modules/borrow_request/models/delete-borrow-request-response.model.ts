import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class DeleteBorrowRequestResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}
