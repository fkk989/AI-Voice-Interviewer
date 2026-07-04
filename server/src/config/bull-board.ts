import { interviewBullQueue } from "@app/queues/interview.queue";
import { emailBullQueue } from "@app/queues/email.queue";
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";

export function createBullBoardRouter() {
  const serverAdapter = new ExpressAdapter();

  serverAdapter.setBasePath("/admin/queues");

  createBullBoard({
    queues: [
      new BullMQAdapter(interviewBullQueue),
      new BullMQAdapter(emailBullQueue),
    ],
    serverAdapter,
  });

  return serverAdapter.getRouter();
}
