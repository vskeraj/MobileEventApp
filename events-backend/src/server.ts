import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logEmailDeliveryMode } from "./lib/email.js";
import { startEventReminderScheduler } from "./modules/notifications/notifications.scheduler.js";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`events-app-backend API listening on port ${env.PORT}`);
  logEmailDeliveryMode();
});

startEventReminderScheduler();
