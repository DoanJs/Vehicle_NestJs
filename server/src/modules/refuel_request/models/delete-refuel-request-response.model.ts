import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class DeleteRefuelRequestResponse {
  @Field()
  success: boolean;

  @Field()
  message: string;
}
