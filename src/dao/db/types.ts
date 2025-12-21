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
  // external IDs
  tmdb_id: string | null;
  tvdb_id: string | null;
  imdb_id: string | null;
  // Plex fields
  plex_id: string | null;
  plex_view_offset: number | null;
  plex_view_count: number | null;
  plex_last_viewed_at: number | null;
  plex_synced_at: number | null;
  // Jellyfin fields
  jellyfin_id: string | null;
  jellyfin_view_offset: number | null;
  jellyfin_view_count: number | null;
  jellyfin_last_viewed_at: number | null;
  jellyfin_synced_at: number | null;
  // extra metadata
  title: string;
  created_at: ColumnType<string, string | undefined, string>;
}

export type Item = Selectable<ItemTable>;
export type NewItem = Insertable<ItemTable>;
export type UpdateItem = Updateable<ItemTable>;
