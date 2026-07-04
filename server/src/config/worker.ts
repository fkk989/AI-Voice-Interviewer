import { startInterviewWorker } from "@app/queues/interview.worker";
import { startEmailWorker } from "@app/queues/email.worker";

export function startWorkers(): void {
  startInterviewWorker();
  startEmailWorker();
  console.log("✅ Interview worker started");
  console.log("✅ Email worker started");
}
