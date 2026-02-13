import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class GqlAuthGuard extends AuthGuard('jwt') {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();

    // If user is already attached (e.g. via WebSocket onConnect), skip Passport's logic
    // which tries to use HTTP-specific methods like req.logIn()
    if (req?.user) {
      return true;
    }

    return super.canActivate(context) as Promise<boolean>;
  }

  getRequest(ctx: ExecutionContext) {
    return GqlExecutionContext.create(ctx).getContext().req;
  }
}
