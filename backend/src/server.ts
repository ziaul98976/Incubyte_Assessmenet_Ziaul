import "dotenv/config";
import { createApp } from "./app";
import { loadConfig } from "./config";
import { openDatabase } from "./db/database";

const config = loadConfig();
const app = createApp({ db: openDatabase(config.databasePath), jwtSecret: config.jwtSecret });

app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
