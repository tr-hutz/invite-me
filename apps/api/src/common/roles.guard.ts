import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class RolesGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const req = context.switchToHttp().getRequest();
        const roles = context.getHandler()['roles'] || [];

        if (!roles.length) return true;
        return roles.includes(req.user?.role);
    }
}
