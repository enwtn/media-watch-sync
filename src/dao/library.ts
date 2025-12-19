export interface LibraryItem {
  tmdbId?: string;
  tvdbId?: string;
  imdbId?: string;
  debugTitle: string;
}

export interface LibraryService {
  getTvShows(): Promise<LibraryItem[]>;
  close(): Promise<void>;
}
