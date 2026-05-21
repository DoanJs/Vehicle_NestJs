import { Field, InputType, Int } from '@nestjs/graphql';
import { ReturnRequestType } from '../entities/return_request.entity';

@InputType()
export class UpdateReturnRequestInput {
  @Field(() => Int)
  id: number;

  @Field({ nullable: true })
  reason?: string;

  @Field(() => ReturnRequestType, { nullable: true })
  type?: ReturnRequestType;

  @Field(() => Int, { nullable: true })
  vehicleId?: number;
}
