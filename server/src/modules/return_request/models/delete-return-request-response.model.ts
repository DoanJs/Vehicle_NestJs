import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class DeleteReturnRequestResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}
