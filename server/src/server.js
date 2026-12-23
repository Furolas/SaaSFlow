import dotenv from "dotenv";
dotenv.config();
import startSubscriptionLifecycleJob from "./jobs/subscriptionLifecycle.job.js";

import app from "./app.js";

console.log("SERVER TIME:", new Date());
console.log("SERVER TIMESTAMP:", Math.floor(Date.now() / 1000));

const PORT = process.env.PORT || 5000;

startSubscriptionLifecycleJob();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});