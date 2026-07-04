import { Queue, Worker, ConnectionOptions, Processor } from "bullmq";

const connection: ConnectionOptions = {
  url: process.env.REDIS_URL,
};

export function createQueue<T = unknown>(name: string): Queue<T> {
  return new Queue<T>(name, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
    },
  });
}

export function createWorker<T = unknown>(name: string, handler: Processor<T>) {
  return new Worker<T>(name, handler, {
    connection,
    concurrency: 10,
  });
}
