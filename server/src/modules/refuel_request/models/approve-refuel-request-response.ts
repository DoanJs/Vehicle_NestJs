import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ApproveRefuelRequestResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}
