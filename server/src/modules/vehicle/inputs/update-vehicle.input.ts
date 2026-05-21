import { Field, InputType, Int } from '@nestjs/graphql';

@InputType()
export class UpdateVehicleInput {
  @Field(() => Int)
  id: number;

  @Field({ nullable: true })
  type?: string;

  @Field({ nullable: true })
  plate?: string;

  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  fuelLevel?: string;

  @Field(() => Int, { nullable: true })
  currentKm?: number;

  @Field({ nullable: true })
  cleanStatus?: string;
}