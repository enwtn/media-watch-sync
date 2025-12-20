import { ExpressionWrapper, Kysely, SqlBool, SqliteDialect } from "kysely";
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

export async function bulkUpsertItems(db: Client, items: LibraryItem[]) {
  await db.transaction().execute(async (trx) => {
    for (const item of items) {
      const existing = await trx
        .selectFrom("item")
        .selectAll()
        .where((eb) => {
          const conditions: ExpressionWrapper<DbSchema, "item", SqlBool>[] = [];

          if (item.tmdbId) conditions.push(eb("tmdb_id", "=", item.tmdbId));
          if (item.tvdbId) conditions.push(eb("tvdb_id", "=", item.tvdbId));
          if (item.imdbId) conditions.push(eb("imdb_id", "=", item.imdbId));

          return eb.or(conditions);
        })
        .executeTakeFirst();

      if (existing) {
        // console.log(`Updating existing item`, item);
        await trx
          .updateTable("item")
          .set({
            tvdb_id: item.tvdbId,
            tmdb_id: item.tmdbId,
            imdb_id: item.imdbId,
            view_count: item.viewCount,
            view_offset: item.viewOffset,
          })
          .where("id", "=", existing.id)
          .execute();
      } else {
        // console.log(`Inserting new item`, item);
        await trx
          .insertInto("item")
          .values({
            tvdb_id: item.tvdbId,
            tmdb_id: item.tmdbId,
            imdb_id: item.imdbId,
            view_count: item.viewCount,
            view_offset: item.viewOffset,
          })
          .execute();
      }
    }
  });
}
