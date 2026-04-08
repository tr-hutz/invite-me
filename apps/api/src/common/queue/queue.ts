import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL);

export const seatQueue = new Queue('seat', { connection });

export const notificationQueue = new Queue('notification', { connection });
