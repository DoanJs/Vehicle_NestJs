import { Field, InputType, Int } from '@nestjs/graphql';

@InputType()
export class CreateVehicleInput {
  @Field()
  type: string;

  @Field()
  plate: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  imageUrl?: string;

  @Field({ nullable: true })
  fuelLevel?: string;

  @Field(() => Int, { nullable: true })
  currentKm?: number;

  @Field({ nullable: true })
  cleanStatus?: string;
}