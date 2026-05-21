import { Field, Int, ObjectType } from '@nestjs/graphql';
import { BorrowRequestModel } from '../../borrow_request/models/borrow_request.model';

@ObjectType()
export class VehicleModel {
  @Field(() => Int)
  id: number;

  @Field()
  type: string;

  @Field()
  status: string;

  @Field()
  plate: string;

  @Field()
  name: string;

  @Field()
  imageUrl: string;

  @Field({ nullable: true })
  fuelLevel?: string;

  @Field(() => Int)
  currentKm: number;

  @Field({ nullable: true })
  cleanStatus?: string;

  @Field(() => Int, { nullable: true })
  borrowRequestId?: number;

  @Field(() => BorrowRequestModel, { nullable: true })
  borrowRequest?: BorrowRequestModel;
}
