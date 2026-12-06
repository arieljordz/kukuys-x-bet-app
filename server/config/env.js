// config/env.js
// Loads environment variables for the current app environment.
// Must be imported before anything that reads process.env.
//
// Environment is picked in this order:
//   1. --env=<name> CLI flag   (e.g. `node server.js --env=production`)
//   2. APP_ENV variable
//   3. NODE_ENV=production -> "production", otherwise "local"
//
// Files loaded (earlier wins, real env vars always win over files):
//   .env.<env>  ->  .env
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const cliEnv = process.argv.find((arg) => arg.startsWith("--env="))?.split("=")[1];

export const APP_ENV =
  cliEnv ||
  process.env.APP_ENV ||
  (process.env.NODE_ENV === "production" ? "production" : "local");

dotenv.config({ path: path.join(rootDir, `.env.${APP_ENV}`), quiet: true });
dotenv.config({ path: path.join(rootDir, ".env"), quiet: true });

if (APP_ENV === "production" && !process.env.NODE_ENV) {
  process.env.NODE_ENV = "production";
}

console.log(`⚙️  Environment: ${APP_ENV}`);

export default APP_ENV;
