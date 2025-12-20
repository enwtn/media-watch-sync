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

function getLibraryItems(metadata: Metadata[]): LibraryItem[] {
  return metadata
    .map((item) => {
      const tmdbId = findId(item.Guid, "tmdb");
      const tvdbId = findId(item.Guid, "tvdb");
      const imdbId = findId(item.Guid, "imdb");

      if (!tmdbId && !tvdbId && !imdbId) {
        console.warn(
          `Library item "${getDebugTitle(
            item
          )}" is missing all known IDs (tmdb, tvdb, imdb)`
        );
        return undefined;
      }

      return {
        tmdbId,
        tvdbId,
        imdbId,
        debugTitle: getDebugTitle(item),
        viewCount: item.viewCount ?? 0,
        viewOffset: item.viewOffset,
      };
    })
    .filter((item) => item !== undefined) as LibraryItem[];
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
