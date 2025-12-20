import { Kysely, sql } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  // -- TABLES --

  await db.schema
    .createTable("item")
    .addColumn("id", "integer", (col) =>
      col.primaryKey().autoIncrement().notNull()
    )
    .addColumn("tmdb_id", "text")
    .addColumn("tvdb_id", "text")
    .addColumn("imdb_id", "text")
    .addColumn("view_count", "integer")
    .addColumn("view_offset", "integer")
    .addColumn("last_viewed", "integer")
    .addColumn("created_at", "text", (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .execute();

  // -- INDEXES --

  await db.schema
    .createIndex("item_tvdb_id_unique")
    .on("item")
    .column("tvdb_id")
    .unique()
    .execute();

  await db.schema
    .createIndex("item_tmdb_id_unique")
    .on("item")
    .column("tmdb_id")
    .unique()
    .execute();

  await db.schema
    .createIndex("item_imdb_id_unique")
    .on("item")
    .column("imdb_id")
    .unique()
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  throw new Error("Not implemented");
}
