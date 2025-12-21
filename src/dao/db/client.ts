import { ExpressionWrapper, Kysely, sql, SqlBool, SqliteDialect } from "kysely";
import { DbSchema, Item, NewItem, UpdateItem } from "./types";
import Database from "better-sqlite3";
import { LibraryItem } from "../library";
import { get } from "node:http";

type Client = Kysely<DbSchema>;

export function createDbClient(): Kysely<DbSchema> {
  const db = new Kysely<DbSchema>({
    dialect: new SqliteDialect({ database: new Database("./sync.db") }),
  });

  return db;
}

function canInsert(item: LibraryItem): boolean {
  if (!item.tmdbId && !item.tvdbId && !item.imdbId) {
    console.warn(`item missing ids - "${item.title}", skipping...`);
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
      if (item.plexId) conditions.push(eb("plex_id", "=", item.plexId));
      if (item.jellyfinId)
        conditions.push(eb("jellyfin_id", "=", item.jellyfinId));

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

async function insertItem(db: Kysely<DbSchema>, item: NewItem) {
  return db.insertInto("item").values(item).execute();
}

function dbItemFromLibraryItem(item: LibraryItem): NewItem {
  return {
    title: item.title,
    tvdb_id: item.tvdbId,
    tmdb_id: item.tmdbId,
    imdb_id: item.imdbId,

    plex_id: item.plexId,
    plex_view_count: item.plexViewCount,
    plex_view_offset: item.plexViewOffset,
    plex_last_viewed_at: item.plexLastViewedAt,
    plex_synced_at: item.plexSyncedAt,

    jellyfin_id: item.jellyfinId,
    jellyfin_view_count: item.jellyfinViewCount,
    jellyfin_view_offset: item.jellyfinViewOffset,
    jellyfin_last_viewed_at: item.jellyfinLastViewedAt,
    jellyfin_synced_at: item.jellyfinSyncedAt,
  };
}

export async function upsertItems(db: Client, items: LibraryItem[]) {
  const filteredItems = items.filter(canInsert);

  await db.transaction().execute(async (trx) => {
    for (const item of filteredItems) {
      const existing = await fetchItem(trx, item);

      if (existing) {
        await updateItem(trx, existing.id, dbItemFromLibraryItem(item));
      } else {
        await insertItem(trx, dbItemFromLibraryItem(item));
      }
    }
  });
}

export async function getItemsToUpdate(
  db: Client,
  service: "plex" | "jellyfin"
): Promise<Item[]> {
  const oppositeService = service === "plex" ? "jellyfin" : "plex";

  return db
    .selectFrom("item")
    .selectAll()
    .where((eb) =>
      eb.and([
        eb(`${service}_id`, "is not", null),
        eb(
          sql`coalesce(${eb.ref(`${service}_view_offset`)}, 0)`,
          "<",
          sql`coalesce(${eb.ref(`${oppositeService}_view_offset`)}, 0)`
        ),
        eb(
          sql`coalesce(${eb.ref(`${service}_last_viewed_at`)}, 0)`,
          "<",
          sql`coalesce(${eb.ref(`${oppositeService}_last_viewed_at`)}, 0)`
        ),
      ])
    )
    .execute();
}
