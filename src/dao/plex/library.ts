import { LibraryItem, LibraryService } from "../library";
import { PlexClient } from "./client";
import { MediaType, Metadata } from "./types";

function getLibraryItems(metadata: Metadata[]): LibraryItem[] {
  return metadata.map((item) => {
    const tmdbGuid = item.Guid?.find((g) => g.id.startsWith("tmdb://"));
    const tvdbGuid = item.Guid?.find((g) => g.id.startsWith("tvdb://"));
    const imdbGuid = item.Guid?.find((g) => g.id.startsWith("imdb://"));

    return {
      tmdbId: tmdbGuid ? tmdbGuid.id.split("tmdb://")[1] : undefined,
      tvdbId: tvdbGuid ? tvdbGuid.id.split("tvdb://")[1] : undefined,
      imdbId: imdbGuid ? imdbGuid.id.split("imdb://")[1] : undefined,
      debugTitle: item.title,
    };
  });
}

export class PlexLibraryService implements LibraryService {
  private readonly api: PlexClient;

  constructor(api: PlexClient) {
    this.api = api;
  }

  public async getTvShows(): Promise<LibraryItem[]> {
    const items = await this.api.getLibraryItems({
      MediaQuery: {
        type: MediaType.Episode,
      },
    });

    return getLibraryItems(items.MediaContainer.Metadata ?? []);
  }
  close(): Promise<void> {
    throw new Error("Method not implemented.");
  }
}
