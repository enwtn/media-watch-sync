import { ItemState, LibraryItem, LibraryService } from "../library";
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

    return items.MediaContainer.Metadata?.map(getLibraryItem) ?? [];
  }

  public async updateItemStatus(
    itemId: string,
    currentItemState: ItemState,
    desiredItemState: ItemState
  ): Promise<void> {
    if (desiredItemState.played && !currentItemState.played) {
      await this.api.markWatched(itemId);
    }

    if (desiredItemState.viewOffset !== currentItemState.viewOffset) {
      await this.api.setWatchProgress(itemId, desiredItemState.viewOffset ?? 0);
    }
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

function getLibraryItem(metadata: Metadata): LibraryItem {
  const tmdbId = findId(metadata.Guid, "tmdb");
  const tvdbId = findId(metadata.Guid, "tvdb");
  const imdbId = findId(metadata.Guid, "imdb");

  return {
    tmdbId,
    tvdbId,
    imdbId,
    title: getFullTitle(metadata),
    plexId: metadata.ratingKey,
    plexItemState: {
      played: (metadata.viewCount ?? 0) > 0,
      viewOffset: metadata.viewOffset,
      lastViewedAt: metadata.lastViewedAt
        ? metadata.lastViewedAt * 1000
        : undefined,
    },
  };
}
