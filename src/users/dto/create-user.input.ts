import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsStrongPassword, Length, MinLength } from 'class-validator';

@InputType()
export class CreateUserInput {
  @Field()
  @Length(3, 50, { message: 'Name must be between 3 and 50 characters long' })
  name: string;

  @Field()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @Field()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @IsStrongPassword()
  password: string;
}
