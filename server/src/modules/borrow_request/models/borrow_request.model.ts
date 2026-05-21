import { Field, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import {
  BorrowRequestStatus,
  BorrowRequestType,
} from '../entities/borrow_request.entity';
import { VehicleModel } from '../../vehicle/models/vehicle.model';
import { UserModel } from '../../user/models/user.model';

registerEnumType(BorrowRequestStatus, {
  name: 'BorrowRequestStatus',
});

registerEnumType(BorrowRequestType, {
  name: 'BorrowRequestType',
});

@ObjectType()
export class BorrowRequestModel {
  @Field(() => Int)
  id: number;

  @Field()
  reason: string;

  @Field(() => BorrowRequestStatus)
  status: string;

  @Field(() => BorrowRequestType)
  type: BorrowRequestType;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field()
  requestedById: number;

  @Field(() => Int)
  vehicleId: number;

  // ------------more

  @Field(() => VehicleModel, { nullable: true })
  vehicle?: VehicleModel;
  
  @Field(() => UserModel, { nullable: true })
  requestedBy?: UserModel;

}
