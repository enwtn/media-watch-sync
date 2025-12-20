import { LibraryItem, LibraryService } from "../library";
import { PlexClient } from "./client";
import { MediaType, Metadata } from "./types";

function getDebugTitle(item: Metadata): string {
  return `${item.grandparentTitle} - ${item.parentTitle} - ${item.title}`;
}

function findId(ids: Metadata["Guid"], provider: string) {
  const matchingId = ids?.find((g) => g.id.startsWith(`${provider}://`));
  return matchingId ? matchingId.id.split(`${provider}://`)[1] : undefined;
}

function getLibraryItem(metadata: Metadata): LibraryItem {
  const tmdbId = findId(metadata.Guid, "tmdb");
  const tvdbId = findId(metadata.Guid, "tvdb");
  const imdbId = findId(metadata.Guid, "imdb");

  return {
    tmdbId,
    tvdbId,
    imdbId,
    debugTitle: getDebugTitle(metadata),
    viewCount: metadata.viewCount,
    viewOffset: metadata.viewOffset,
    lastViewed: metadata.lastViewedAt,
  };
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

    return items.MediaContainer.Metadata?.map(getLibraryItem) ?? [];
  }
  close(): Promise<void> {
    throw new Error("Method not implemented.");
  }
}
