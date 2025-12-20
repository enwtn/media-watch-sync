export interface LibraryItem {
  debugTitle: string;
  tmdbId?: string;
  tvdbId?: string;
  imdbId?: string;
  viewCount?: number;
  viewOffset?: number;
  lastViewed?: number;
}

export interface LibraryService {
  getTvShows(): Promise<LibraryItem[]>;
  close(): Promise<void>;
}
