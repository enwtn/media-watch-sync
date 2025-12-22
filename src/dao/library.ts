export interface LibraryItem {
  title: string;
  tmdbId?: string;
  tvdbId?: string;
  imdbId?: string;

  plexId?: string;
  plexItemState?: ItemState;

  jellyfinId?: string;
  jellyfinItemState?: ItemState;
}

export interface ItemState {
  played?: boolean;
  viewOffset?: number;
  lastViewedAt?: number;
}

export interface LibraryService {
  getTvShows(): Promise<LibraryItem[]>;
  updateItemStatus(
    itemId: string,
    currentItemState: ItemState,
    desiredItemState: ItemState
  ): Promise<void>;
  close(): Promise<void>;
}
