import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { FuelLevel } from '../../return_request/inputs/submit-return-request.input';

@InputType()
export class SubmitRefuelRequestInput {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  vehicleId: number;

  @Field(() => Float)
  @IsInt()
  @Min(1)
  liters: number;

  @Field(() => FuelLevel)
  @IsEnum(FuelLevel)
  fuelLevel: FuelLevel;

  @Field(() => FuelLevel)
  @IsEnum(FuelLevel)
  previousFuelLevel: FuelLevel;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  note?: string;
}
