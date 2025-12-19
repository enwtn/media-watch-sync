import { ColumnType, Generated } from "kysely";

export interface DbSchema {
  item: ItemTable;
}

export interface ItemTable {
  id: Generated<number>;
  tvdbId: string;
  tmdbId: string;
  imdbId: string;
  created_at: ColumnType<Date, string | undefined, Date>;
}
