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

    // view offset should default to 0 if not present
    // but we don't want to update it if the item is from the other service

    ...(item.plexId && {
      plex_id: item.plexId,
      plex_played: item.plexItemState?.played ? 1 : 0,
      plex_view_offset: item.plexItemState?.viewOffset ?? 0,
      plex_last_viewed_at: item.plexItemState?.lastViewedAt,
    }),

    ...(item.jellyfinId && {
      jellyfin_id: item.jellyfinId,
      jellyfin_played: item.jellyfinItemState?.played ? 1 : 0,
      jellyfin_view_offset: item.jellyfinItemState?.viewOffset ?? 0,
      jellyfin_last_viewed_at: item.jellyfinItemState?.lastViewedAt,
    }),
  };
}

function libraryItemFromDbItem(item: Item): LibraryItem {
  return {
    title: item.title,
    tvdbId: item.tvdb_id ?? undefined,
    tmdbId: item.tmdb_id ?? undefined,
    imdbId: item.imdb_id ?? undefined,

    plexId: item.plex_id ?? undefined,
    plexItemState: {
      played: item.plex_played === null ? undefined : !!item.plex_played,
      viewOffset: item.plex_view_offset ?? undefined,
      lastViewedAt: item.plex_last_viewed_at ?? undefined,
    },

    jellyfinId: item.jellyfin_id ?? undefined,
    jellyfinItemState: {
      played:
        item.jellyfin_played === null ? undefined : !!item.jellyfin_played,
      viewOffset: item.jellyfin_view_offset ?? undefined,
      lastViewedAt: item.jellyfin_last_viewed_at ?? undefined,
    },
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
): Promise<LibraryItem[]> {
  const oppositeService = service === "plex" ? "jellyfin" : "plex";

  const items = await db
    .selectFrom("item")
    .selectAll()
    .where((eb) =>
      eb.and([
        eb(`${service}_id`, "is not", null),
        eb(
          sql`coalesce(${eb.ref(`${service}_last_viewed_at`)}, 0)`,
          "<",
          sql`coalesce(${eb.ref(`${oppositeService}_last_viewed_at`)}, 0)`
        ),
        eb.or([
          eb(
            `${service}_view_offset`,
            "!=",
            eb.ref(`${oppositeService}_view_offset`)
          ),
          eb.and([
            eb(`${oppositeService}_played`, "=", 1),
            eb(`${service}_played`, "!=", 1),
          ]),
        ]),
      ])
    )
    .execute();

  return items.map(libraryItemFromDbItem);
}
