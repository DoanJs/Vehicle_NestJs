import { Field, Float, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { UserModel } from '../../user/models/user.model';
import { VehicleModel } from '../../vehicle/models/vehicle.model';
import {
  RefuelRequestStatus,
  RefuelRequestType,
} from '../entities/refuel_request.entity';

registerEnumType(RefuelRequestStatus, {
  name: 'RefuelRequestStatus',
});

registerEnumType(RefuelRequestType, {
  name: 'RefuelRequestType',
});

@ObjectType()
export class RefuelRequestModel {
  @Field(() => Int)
  id: number;

  @Field(() => Float)
  liters: number;

  @Field()
  fuelLevel: string;

  @Field()
  previousFuelLevel: string;

  @Field({ nullable: true })
  note?: string;

  @Field(() => RefuelRequestStatus)
  status: RefuelRequestStatus;

  @Field(() => RefuelRequestType)
  type: RefuelRequestType;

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
