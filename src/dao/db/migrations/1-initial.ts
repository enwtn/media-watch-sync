import { Kysely, sql } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable("item")
    .addColumn("id", "integer", (col) =>
      col.primaryKey().autoIncrement().notNull()
    )
    // external IDs
    .addColumn("tmdb_id", "text", (col) => col.unique())
    .addColumn("tvdb_id", "text", (col) => col.unique())
    .addColumn("imdb_id", "text", (col) => col.unique())
    // Plex fields
    .addColumn("plex_id", "text", (col) => col.unique())
    .addColumn("plex_view_count", "integer")
    .addColumn("plex_view_offset", "integer")
    .addColumn("plex_last_viewed_at", "integer")
    .addColumn("plex_synced_at", "integer")
    // Jellyfin fields
    .addColumn("jellyfin_id", "text", (col) => col.unique())
    .addColumn("jellyfin_view_count", "integer")
    .addColumn("jellyfin_view_offset", "integer")
    .addColumn("jellyfin_last_viewed_at", "integer")
    .addColumn("jellyfin_synced_at", "integer")
    // extra metadata
    .addColumn("title", "text", (col) => col.notNull())
    .addColumn("created_at", "text", (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  throw new Error("Not implemented");
}
