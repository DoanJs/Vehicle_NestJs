import { Field, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { UserModel } from '../../user/models/user.model';
import { VehicleModel } from '../../vehicle/models/vehicle.model';
import {
  ReturnRequestStatus,
  ReturnRequestType,
} from '../entities/return_request.entity';
import { CleanStatus, FuelLevel } from '../inputs/submit-return-request.input';

registerEnumType(ReturnRequestStatus, {
  name: 'ReturnRequestStatus',
});

registerEnumType(ReturnRequestType, {
  name: 'ReturnRequestType',
});

registerEnumType(FuelLevel, {
  name: 'FuelLevel',
});

registerEnumType(CleanStatus, {
  name: 'CleanStatus',
});

@ObjectType()
export class ReturnRequestModel {
  @Field(() => Int)
  id: number;

  @Field(() => Int)
  currentKm: number;

  @Field(() => Int)
  kmIncrease: number;

  @Field()
  fuelLevel: string;

  @Field()
  cleanStatus: string;

  @Field({ nullable: true })
  note?: string;

  @Field(() => ReturnRequestStatus)
  status: ReturnRequestStatus;

  @Field(() => ReturnRequestType)
  type: ReturnRequestType;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Int)
  requestedById: number;

  @Field(() => Int)
  vehicleId: number;

  @Field(() => VehicleModel, { nullable: true })
  vehicle?: VehicleModel;

  @Field(() => UserModel, { nullable: true })
  requestedBy?: UserModel;
}
