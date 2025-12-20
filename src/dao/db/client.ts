import { ExpressionWrapper, Kysely, SqlBool, SqliteDialect } from "kysely";
import { DbSchema, Item, NewItem, UpdateItem } from "./types";
import Database from "better-sqlite3";
import { LibraryItem } from "../library";

type Client = Kysely<DbSchema>;

export function createDbClient(): Kysely<DbSchema> {
  const db = new Kysely<DbSchema>({
    dialect: new SqliteDialect({ database: new Database("./sync.db") }),
  });

  return db;
}

function canInsert(item: LibraryItem): boolean {
  if (!item.tmdbId && !item.tvdbId && !item.imdbId) {
    console.warn(`item missing ids - "${item.debugTitle}", skipping...`);
    return false;
  }

  return true;
}

async function fetchItem(
  db: Kysely<DbSchema>,
  item: LibraryItem
): Promise<Item | undefined> {
  return db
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
}

async function updateItem(
  db: Kysely<DbSchema>,
  itemId: number,
  update: UpdateItem
) {
  return db.updateTable("item").set(update).where("id", "=", itemId).execute();
}

export function insertItem(db: Kysely<DbSchema>, item: NewItem) {
  return db.insertInto("item").values(item).execute();
}

export async function upsertItems(db: Client, items: LibraryItem[]) {
  const filteredItems = items.filter(canInsert);

  await db.transaction().execute(async (trx) => {
    for (const item of filteredItems) {
      const existing = await fetchItem(trx, item);

      if (existing) {
        // console.log(`Updating existing item`, item);
        const updatedItem = {
          ...existing,
          tvdb_id: item.tvdbId ?? existing.tvdb_id,
          tmdb_id: item.tmdbId ?? existing.tmdb_id,
          imdb_id: item.imdbId ?? existing.imdb_id,
          view_count: Math.max(item.viewCount ?? 0, existing.view_count ?? 0),
        };

        if ((item.lastViewed ?? 0) >= (existing.last_viewed ?? 0)) {
          updatedItem.view_offset = item.viewOffset ?? null;
          updatedItem.last_viewed = item.lastViewed ?? null;
        }

        await updateItem(trx, existing.id, updatedItem);
      } else {
        // console.log(`Inserting new item`, item);
        await insertItem(trx, {
          tvdb_id: item.tvdbId,
          tmdb_id: item.tmdbId,
          imdb_id: item.imdbId,
          view_count: item.viewCount,
          view_offset: item.viewOffset,
        });
      }
    }
  });
}
