import { Field, InputType, Int } from '@nestjs/graphql';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export enum FuelLevel {
  EMPTY = 'empty',
  QUARTER = 'quarter',
  HALF = 'half',
  THREE_QUARTER = 'three_quarter',
  FULL = 'full',
}

export enum CleanStatus {
  CLEAN = 'clean',
  DIRTY = 'dirty',
}

@InputType()
export class SubmitReturnRequestInput {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  vehicleId: number;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  currentKm: number;

  @Field(() => FuelLevel)
  @IsEnum(FuelLevel)
  fuelLevel: FuelLevel;

  @Field(() => CleanStatus)
  @IsEnum(CleanStatus)
  cleanStatus: CleanStatus;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  note?: string;
}
