import {
  ColumnType,
  Generated,
  Insertable,
  Selectable,
  Updateable,
} from "kysely";

export interface DbSchema {
  item: ItemTable;
}

export interface ItemTable {
  id: Generated<number>;
  tvdb_id: string | null;
  tmdb_id: string | null;
  imdb_id: string | null;
  view_count: number | null;
  view_offset: number | null;
  last_viewed: number | null;
  created_at: ColumnType<Date, string | undefined, Date>;
}

export type Item = Selectable<ItemTable>;
export type NewItem = Insertable<ItemTable>;
export type UpdateItem = Updateable<ItemTable>;
