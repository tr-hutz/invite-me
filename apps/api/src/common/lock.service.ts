import { redis } from './redis';

export async function acquireLock(key: string, ttl = 5000) {
  // hardening by giving unique value
  const value = `${Date.now()}-${Math.random()}`;

  // const result = await redis.set(key, '1', { NX: true, PX: ttl });
  const result = await redis.call('SET', key, '1', 'PX', ttl, 'NX');

  return result === 'OK' ? value : null;
}

export async function releaseLock(key: string, value: string) {
  // const current = await redis.get(key);

  // if (current === value) {
  //     await redis.del(key);
  // }

  const script = `
    if redis.call("GET", KEYS[1]) == ARGV[1]
    then
      return redis.call("DEL", KEYS[1])
    else
        return 0
    end
    `;

  await redis.eval(script, 1, key, value);
}
