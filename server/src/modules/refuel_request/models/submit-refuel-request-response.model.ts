import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class SubmitRefuelRequestResponse {
  @Field(() => Boolean)
  success: boolean;

  @Field(() => String)
  message: string;

  @Field(() => Number, { nullable: true })
  requestId?: number;
}
