import * as path from "path";
import { promises as fs } from "fs";
import { Kysely, Migrator, FileMigrationProvider } from "kysely";
import { DbSchema } from "./types";

const __dirname = path.dirname(new URL(import.meta.url).pathname);

export async function migrateToLatest(db: Kysely<DbSchema>) {
  console.log("Migrating database to latest version...");

  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      // This needs to be an absolute path.
      migrationFolder: path.join(__dirname, "./migrations"),
    }),
  });

  const { error, results } = await migrator.migrateToLatest();

  results?.forEach((it) => {
    if (it.status === "Success") {
      console.log(`migration "${it.migrationName}" was executed successfully`);
    } else if (it.status === "Error") {
      console.error(`failed to execute migration "${it.migrationName}"`);
    }
  });

  if (results?.every((it) => it.status === "NotExecuted")) {
    console.log("Database is already up to date.");
  }

  if (error) {
    console.error("failed to migrate db");
    console.error(error);
    process.exit(1);
  }
}
