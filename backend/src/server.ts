import { app } from "./app.ts";
import { getSmsProvider } from "./notifications/providers.ts";
import { startNotificationWorker } from "./notifications/worker.ts";

const port = Number(process.env.PORT || 8280);

const server = app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});

const stopWorker = startNotificationWorker(getSmsProvider());

function shutdown() {
  stopWorker();
  server.close(() => process.exit(0));
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
