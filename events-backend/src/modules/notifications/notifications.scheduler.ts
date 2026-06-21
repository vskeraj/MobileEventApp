import { processDueEventReminders } from "./notifications.service.js";

const REMINDER_POLL_INTERVAL_MS = 60_000;

export function startEventReminderScheduler() {
  let isRunning = false;

  async function tick() {
    if (isRunning) {
      console.info("[notifications] Skipping reminder scheduler tick because previous tick is still running");
      return;
    }

    isRunning = true;

    try {
      const result = await processDueEventReminders();

      if (result.processed > 0) {
        console.info(
          `[notifications] Reminder scheduler processed ${result.processed} reminder(s): ${result.sent} sent, ${result.failed} failed`
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown scheduler error";
      console.error(`[notifications] Reminder scheduler failed: ${message}`);
    } finally {
      isRunning = false;
    }
  }

  console.info("[notifications] Event reminder scheduler started");
  void tick();

  return setInterval(() => {
    void tick();
  }, REMINDER_POLL_INTERVAL_MS);
}
