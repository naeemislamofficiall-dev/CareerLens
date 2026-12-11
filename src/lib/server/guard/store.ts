import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export interface GuardStore {
	kind: "redis" | "memory";
	/** true = allowed. Sliding window in Redis, fixed window in memory. */
	rateLimit(key: string, limit: number, windowSec: number): Promise<boolean>;
	/** true = quota used. false = quota already full (nothing consumed). */
	useQuota(key: string, limit: number, ttlSec: number): Promise<boolean>;
	refundQuota(key: string): Promise<void>;
	/** Adds to a counter (e.g. tokens used today) and returns the new total. */
	addToCounter(key: string, amount: number, ttlSec: number): Promise<number>;
	readCounter(key: string): Promise<number>;
}

function memoryStore(): GuardStore {
	const windows = new Map<string, { count: number; resetAt: number }>();
	const counters = new Map<string, { total: number; resetAt: number }>();

	const bump = (key: string, ttlSec: number) => {
		const now = Date.now();
		const current = windows.get(key);
		if (!current || current.resetAt <= now) {
			const fresh = { count: 1, resetAt: now + ttlSec * 1000 };
			windows.set(key, fresh);
			return fresh;
		}
		current.count += 1;
		return current;
	};

	return {
		kind: "memory",
		async rateLimit(key, limit, windowSec) {
			return bump(`rl:${key}`, windowSec).count <= limit;
		},
		async useQuota(key, limit, ttlSec) {
			const entry = bump(`q:${key}`, ttlSec);
			if (entry.count > limit) {
				entry.count -= 1;
				return false;
			}
			return true;
		},
		async refundQuota(key) {
			const entry = windows.get(`q:${key}`);
			if (entry && entry.count > 0) entry.count -= 1;
		},
		async addToCounter(key, amount, ttlSec) {
			const now = Date.now();
			const current = counters.get(key);
			if (!current || current.resetAt <= now) {
				counters.set(key, { total: amount, resetAt: now + ttlSec * 1000 });
				return amount;
			}
			current.total += amount;
			return current.total;
		},
		async readCounter(key) {
			const current = counters.get(key);
			return current && current.resetAt > Date.now() ? current.total : 0;
		},
	};
}

function redisStore(url: string, token: string): GuardStore {
	const redis = new Redis({ url, token });
	const limiters = new Map<string, Ratelimit>();

	const limiterFor = (limit: number, windowSec: number) => {
		const id = `${limit}:${windowSec}`;
		let limiter = limiters.get(id);
		if (!limiter) {
			limiter = new Ratelimit({
				redis,
				limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
				prefix: `cl:rl:${id}`,
			});
			limiters.set(id, limiter);
		}
		return limiter;
	};

	return {
		kind: "redis",
		async rateLimit(key, limit, windowSec) {
			const result = await limiterFor(limit, windowSec).limit(key);
			return result.success;
		},
		async useQuota(key, limit, ttlSec) {
			const k = `cl:q:${key}`;
			const count = await redis.incr(k);
			if (count === 1) await redis.expire(k, ttlSec);
			if (count > limit) {
				await redis.decr(k);
				return false;
			}
			return true;
		},
		async refundQuota(key) {
			const k = `cl:q:${key}`;
			const count = await redis.decr(k);
			if (count < 0) await redis.incr(k);
		},
		async addToCounter(key, amount, ttlSec) {
			const k = `cl:c:${key}`;
			const total = await redis.incrby(k, amount);
			if (total === amount) await redis.expire(k, ttlSec);
			return total;
		},
		async readCounter(key) {
			const value = await redis.get<number>(`cl:c:${key}`);
			return typeof value === "number" ? value : 0;
		},
	};
}

export function createStore(url: string, token: string): GuardStore {
	return url && token ? redisStore(url, token) : memoryStore();
}
