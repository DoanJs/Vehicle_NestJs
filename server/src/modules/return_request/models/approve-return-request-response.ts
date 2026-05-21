import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ApproveReturnRequestResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}
