import { Kysely, SqliteDialect } from "kysely";
import { DbSchema } from "./types";
import Database from "better-sqlite3";
import { LibraryItem } from "../library";

type Client = Kysely<DbSchema>;

export function createDbClient(): Kysely<DbSchema> {
  const db = new Kysely<DbSchema>({
    dialect: new SqliteDialect({ database: new Database("./sync.db") }),
  });

  return db;
}

export async function insertItems(db: Client, items: LibraryItem[]) {
  return db
    .insertInto("item")
    .values(
      items.map(({ tmdbId, tvdbId, imdbId }) => ({
        tmdbId,
        tvdbId,
        imdbId,
      }))
    )
    .execute();
}
