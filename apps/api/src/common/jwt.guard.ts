import { CanActivate, ExecutionContext } from "@nestjs/common";
import * as jwt from 'jsonwebtoken';

export class JwtGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const req = context.switchToHttp().getRequest();
        const auth = req.headers.authorization;

        if (!auth) return false;

        const token = auth.split(" ")[1];

        try {
            req.user = jwt.verify(token, process.env.JWT_SECRET!);
            return true;
        } catch {
            return false;
        }
    }
}
