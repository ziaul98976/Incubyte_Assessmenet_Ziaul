import "dotenv/config";
import { loadConfig } from "./config";
import { openDatabase } from "./db/database";
import { seedAdmin, seedSampleEvents } from "./db/seeding";

const config = loadConfig();
const db = openDatabase(config.databasePath);

await seedAdmin(db, config.admin);
seedSampleEvents(db, new Date());
db.close();

console.log(`Seeded ${config.databasePath}. Admin login: ${config.admin.email}`);
