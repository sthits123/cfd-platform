import { REDIS_URL } from "./config";
import Redis from 'ioredis';

export const redis=new Redis(REDIS_URL)

