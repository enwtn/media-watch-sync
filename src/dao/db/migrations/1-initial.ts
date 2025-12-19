import { Kysely, sql } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .createTable("item")
    .addColumn("id", "integer", (col) =>
      col.primaryKey().autoIncrement().notNull()
    )
    .addColumn("tmdbId", "text")
    .addColumn("tvdbId", "text")
    .addColumn("imdbId", "text")
    .addColumn("created_at", "text", (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  throw new Error("Not implemented");
}
