import { Field, InputType, Int } from '@nestjs/graphql';
import { BorrowRequestType } from '../entities/borrow_request.entity';

@InputType()
export class UpdateBorrowRequestInput {
  @Field(() => Int)
  id: number;

  @Field({ nullable: true })
  reason?: string;

  @Field(() => BorrowRequestType, { nullable: true })
  type?: BorrowRequestType;

  @Field(() => Int, { nullable: true })
  vehicleId?: number;
}
