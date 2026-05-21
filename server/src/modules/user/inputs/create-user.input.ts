import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateUserInput {
  @Field({ nullable: true })
  id: number;

  @Field({ nullable: true })
  fullName: string;

  @Field({ nullable: true })
  shortName: string;

  @Field({ nullable: true })
  email: string;

  @Field({ nullable: true })
  password: string;

  @Field({ nullable: true })
  phone: string;

  @Field({ nullable: true })
  avatar: string;

  @Field({ nullable: true })
  birth: string;

  @Field({ nullable: true })
  role: string;

  @Field({ nullable: true })
  position: string;
}
