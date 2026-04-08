import { Injectable } from "@nestjs/common";
import { PrismaClient } from "@prisma/client/extension";
import { redis } from "../../common/redis";
import { tenantScope } from "../../common/tenant";

const prisma = new PrismaClient();

@Injectable()
export class AnalyticsService {
  async getEventStats(eventId: number, tenantId: number) {
    const cacheKey = `analytics:${eventId}`;

    // check cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // return result from direct query
    const [totalInvitations, confirmed, checkedIn, seats] = await Promise.all([
      prisma.invitation.count({ where: { eventId, ...tenantScope(tenantId) } }),

      prisma.invitation.count({ where: { eventId, ...tenantScope(tenantId), status: 'CONFIRMED' } }),

      prisma.invitation.count({ where: { eventId, ...tenantScope(tenantId), status: 'CHECKED_IN' } }),

      prisma.seat.findMany({ where: { eventId, ...tenantScope(tenantId) }, }),
    ]);

    const totalSeats = seats.length;
    const occupiedSeats = seats.filter(s => s.status === 'OCCUPIED').length;
    const reservedSeats = seats.filter(s => s.status === 'RESERVED').length;

    const result = {
      totalInvitations,
      confirmed,
      checkedIn,
      totalSeats,
      occupiedSeats,
      reservedSeats,
      occupancyRate: totalSeats === 0 ? 0 : (occupiedSeats / totalSeats) * 100,
    };

    // store cache (TTL 10 seconds)
    await redis.set(cacheKey, JSON.stringify(result), 'EX', 10);

    return result;
  }
}