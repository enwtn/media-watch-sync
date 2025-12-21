import { LibraryItem, LibraryService } from "../library";
import { PlexClient } from "./client";
import { MediaType, Metadata } from "./types";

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

    return (
      items.MediaContainer.Metadata?.map((item) =>
        getLibraryItem(item, Date.now())
      ) ?? []
    );
  }

  public async setItemStatus(
    itemId: string,
    viewOffset: number
  ): Promise<void> {
    await this.api.setWatchStatus(itemId, viewOffset);
  }

  public async close(): Promise<void> {
    throw new Error("Method not implemented.");
  }
}

function getFullTitle(item: Metadata): string {
  return `${item.grandparentTitle} - ${item.parentTitle} - ${item.title}`;
}

function findId(ids: Metadata["Guid"], provider: string) {
  const matchingId = ids?.find((g) => g.id.startsWith(`${provider}://`));
  return matchingId ? matchingId.id.split(`${provider}://`)[1] : undefined;
}

function getLibraryItem(metadata: Metadata, syncTime: number): LibraryItem {
  const tmdbId = findId(metadata.Guid, "tmdb");
  const tvdbId = findId(metadata.Guid, "tvdb");
  const imdbId = findId(metadata.Guid, "imdb");

  return {
    tmdbId,
    tvdbId,
    imdbId,
    title: getFullTitle(metadata),
    plexId: metadata.ratingKey,
    plexViewCount: metadata.viewCount,
    plexViewOffset: metadata.viewOffset,
    plexLastViewedAt: metadata.lastViewedAt
      ? metadata.lastViewedAt * 1000
      : undefined,
    plexSyncedAt: syncTime,
  };
}
