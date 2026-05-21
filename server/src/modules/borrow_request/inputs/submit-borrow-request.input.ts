import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsNotEmpty, IsString, MinLength } from 'class-validator';

@InputType()
export class SubmitBorrowRequestInput {
  @Field(() => Int)
  @IsInt()
  vehicleId: number;

  @Field(() => String)
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  reason: string;
}
