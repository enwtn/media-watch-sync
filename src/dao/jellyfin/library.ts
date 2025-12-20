import { Api } from "@jellyfin/sdk";
import { getItemsApi } from "@jellyfin/sdk/lib/utils/api";
import { LibraryItem, LibraryService } from "../library";
import { BaseItemDto } from "@jellyfin/sdk/lib/generated-client/models";
import { endSession } from "./client";

function getOffsetInMs(ticks: number): number {
  return Math.floor(ticks / (10 * 1000 * 1000));
}

function parseLastPlayed(
  dateString: string | null | undefined
): number | undefined {
  if (!dateString) return undefined;

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return undefined;

  return date.getTime();
}

function getLibraryItem(item: BaseItemDto): LibraryItem {
  const { PlaybackPositionTicks, PlayCount } = item.UserData ?? {};
  const { Tmdb, Tvdb, Imdb } = item.ProviderIds || {};

  return {
    tmdbId: Tmdb ?? undefined,
    tvdbId: Tvdb ?? undefined,
    imdbId: Imdb ?? undefined,
    // todo: add series name, season number, episode number? etc.
    debugTitle: item.Name!,
    viewCount: PlayCount,
    viewOffset: PlaybackPositionTicks
      ? getOffsetInMs(PlaybackPositionTicks)
      : undefined,
    lastViewed: parseLastPlayed(item.UserData?.LastPlayedDate),
  };
}

export class JellyfinLibraryService implements LibraryService {
  private readonly api: Api;

  constructor(api: Api) {
    this.api = api;
  }

  public async getTvShows() {
    const items = await getItemsApi(this.api).getItems({
      includeItemTypes: ["Episode"],
      fields: ["ProviderIds"],
      recursive: true,
    });

    return items.data.Items?.map(getLibraryItem) ?? [];
  }

  public async close() {
    endSession(this.api);
  }
}
