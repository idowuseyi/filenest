import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { LoginInput } from './dto/login.input';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { UseGuards } from '@nestjs/common';
import { AuthResponse } from './dto/auth-response';
import { SignupInput } from './dto/signup.input';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthResponse)
  async signup(@Args('signupInput') signupInput: SignupInput) {
    return await this.authService.signup(signupInput);
  }

  @Mutation(() => AuthResponse)
  async login(
    @Args('loginInput') loginInput: LoginInput,
  ): Promise<AuthResponse> {
    return await this.authService.login(loginInput);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  logout(): boolean {
    console.log('User initiated logout. Instructing client to discard JWT.');
    return true;
  }
}
