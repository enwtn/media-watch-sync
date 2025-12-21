import { Api } from "@jellyfin/sdk";
import {
  getItemsApi,
  getUserApi,
  getUserLibraryApi,
} from "@jellyfin/sdk/lib/utils/api";
import { LibraryItem, LibraryService } from "../library";
import { BaseItemDto } from "@jellyfin/sdk/lib/generated-client/models";
import { endSession } from "./client";
import { ItemsApi } from "@jellyfin/sdk/lib/generated-client/api/items-api";

const TICKS_PER_MILLISECOND = 10_000;

export class JellyfinLibraryService implements LibraryService {
  private readonly api: Api;
  private readonly itemsApi: ItemsApi;

  constructor(api: Api) {
    this.api = api;
    this.itemsApi = getItemsApi(api);
  }

  public async getTvShows() {
    const items = await this.itemsApi.getItems({
      includeItemTypes: ["Episode"],
      fields: ["ProviderIds"],
      recursive: true,
    });

    return (
      items.data.Items?.map((item) => getLibraryItem(item, Date.now())) ?? []
    );
  }

  public async writeWatchStatus(
    itemId: string,
    played: boolean,
    offsetMs: number
  ) {
    console.log(
      `Jellyfin: updating watch status for item ${itemId}: played=${played}, offsetMs=${offsetMs}`
    );
    return;

    await this.itemsApi.updateItemUserData({
      itemId,
      updateUserItemDataDto: {
        Played: played,
        PlaybackPositionTicks: offsetMs * TICKS_PER_MILLISECOND,
        // TODO: playCount?
      },
    });
  }

  public async close() {
    endSession(this.api);
  }
}

function getLibraryItem(item: BaseItemDto, syncTime: number): LibraryItem {
  const { PlaybackPositionTicks, PlayCount } = item.UserData ?? {};
  const { Tmdb, Tvdb, Imdb } = item.ProviderIds || {};

  return {
    tmdbId: Tmdb ?? undefined,
    tvdbId: Tvdb ?? undefined,
    imdbId: Imdb ?? undefined,
    // todo: add series name, season number, episode number? etc.
    title: item.Name!,
    jellyfinViewCount: PlayCount,
    jellyfinViewOffset: parsePlaybackPositionTicks(PlaybackPositionTicks),
    jellyfinId: item.Id,
    jellyfinLastViewedAt: parseLastPlayed(item.UserData?.LastPlayedDate),
    jellyfinSyncedAt: syncTime,
  };
}

function parseLastPlayed(
  dateString: string | null | undefined
): number | undefined {
  if (!dateString) return undefined;

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return undefined;

  return date.getTime();
}

function parsePlaybackPositionTicks(
  ticks: number | undefined
): number | undefined {
  if (ticks === undefined) return undefined;
  return Math.floor(ticks / TICKS_PER_MILLISECOND);
}
