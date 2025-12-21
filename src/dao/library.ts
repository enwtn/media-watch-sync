export interface LibraryItem {
  title: string;
  tmdbId?: string;
  tvdbId?: string;
  imdbId?: string;

  plexId?: string;
  plexViewCount?: number;
  plexViewOffset?: number;
  plexLastViewedAt?: number;
  plexSyncedAt?: number;

  jellyfinId?: string;
  jellyfinViewCount?: number;
  jellyfinViewOffset?: number;
  jellyfinLastViewedAt?: number;
  jellyfinSyncedAt?: number;
}

export interface LibraryService {
  getTvShows(): Promise<LibraryItem[]>;
  setItemStatus(itemId: string, viewOffset: number): Promise<void>;
  close(): Promise<void>;
}
