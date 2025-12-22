import { Api } from "@jellyfin/sdk";
import { getItemsApi } from "@jellyfin/sdk/lib/utils/api";
import { ItemState, LibraryItem, LibraryService } from "../library";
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

    return items.data.Items?.map(getLibraryItem) ?? [];
  }

  public async updateItemStatus(
    itemId: string,
    currentItemState: ItemState,
    desiredItemState: ItemState
  ): Promise<void> {
    // await this.itemsApi.updateItemUserData({
    //   itemId,
    //   updateUserItemDataDto: {
    //     Played: offsetMs > 0,
    //     PlaybackPositionTicks: offsetMs * TICKS_PER_MILLISECOND,
    //     // TODO: playCount?
    //   },
    // });
    throw new Error("Method not implemented.");
  }

  public async close() {
    endSession(this.api);
  }
}

function getLibraryItem(item: BaseItemDto): LibraryItem {
  const { PlaybackPositionTicks, PlayCount } = item.UserData ?? {};
  const { Tmdb, Tvdb, Imdb } = item.ProviderIds || {};

  return {
    tmdbId: Tmdb ?? undefined,
    tvdbId: Tvdb ?? undefined,
    imdbId: Imdb ?? undefined,
    // todo: add series name, season number, episode number? etc.
    title: item.Name!,
    jellyfinId: item.Id,
    jellyfinItemState: {
      played: (PlayCount ?? 0) > 0,
      viewOffset: parsePlaybackPositionTicks(PlaybackPositionTicks),
      lastViewedAt: parseLastPlayed(item.UserData?.LastPlayedDate),
    },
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
