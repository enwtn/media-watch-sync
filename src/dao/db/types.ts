import { ColumnType, Generated } from "kysely";

export interface DbSchema {
  item: ItemTable;
}

export interface ItemTable {
  id: Generated<number>;
  tvdb_id: string | null;
  tmdb_id: string | null;
  imdb_id: string | null;
  view_count: number;
  view_offset: number | null;
  created_at: ColumnType<Date, string | undefined, Date>;
}
