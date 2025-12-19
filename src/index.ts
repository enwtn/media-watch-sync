import { main } from "./main";
import { createDbClient } from "./dao/db/client";
import { migrateToLatest } from "./dao/db/util";
import 'dotenv/config'

async function init() {
  const dbClient = createDbClient();
  await migrateToLatest(dbClient);

  try {
    await main(dbClient);
  } finally {
    await dbClient.destroy();
  }
}

init();
