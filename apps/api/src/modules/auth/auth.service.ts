import { Injectable } from "@nestjs/common";
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

@Injectable()
export class AuthService {
    async register(email: string, password: string) {
        const hash = await bcrypt.hash(password, 10);

        return prisma.user.create({
            data: { email, password: hash, role: 'ADMIN' }
        });
    }

    async login(email: string, password: string) {
        const user = await prisma.user.findUnique({ where: { email }});
        if (!user) throw new Error('User not found');

        const match = await bcrypt.compare(password, user.password);
        if (!match) throw new Error('Invalid username or password');

        return {
            token: jwt.sign(
                { userId: user.id, role: user.role },
                process.env.JWT_SECRET!
            )
        };
    }
}
