import { Field, InputType, Int } from '@nestjs/graphql';
import { RefuelRequestType } from '../entities/refuel_request.entity';
import { FuelLevel } from '../../return_request/inputs/submit-return-request.input';

@InputType()
export class UpdateRefuelRequestInput {
  @Field(() => Int)
  id: number;

  @Field({ nullable: true })
  reason?: string;

  @Field(() => RefuelRequestType, { nullable: true })
  type?: RefuelRequestType;

  @Field(() => Int, { nullable: true })
  vehicleId?: number;

  @Field(() => Int, { nullable: true })
  liters?: number;

  @Field(() => FuelLevel, { nullable: true })
  fuelLevel?: FuelLevel;

  @Field(() => FuelLevel, { nullable: true })
  previousFuelLevel?: FuelLevel;

  @Field({ nullable: true })
  note?: string;
}
