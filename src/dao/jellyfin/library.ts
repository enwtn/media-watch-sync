import { Api } from "@jellyfin/sdk";
import { getItemsApi } from "@jellyfin/sdk/lib/utils/api";
import { LibraryItem, LibraryService } from "../library";
import { BaseItemDto } from "@jellyfin/sdk/lib/generated-client/models";
import { endSession } from "./client";

function getOffsetInMs(ticks: number): number {
  return Math.floor(ticks / (10 * 1000 * 1000));
}

function getLibraryItem(BaseItemDto: BaseItemDto): LibraryItem | undefined {
  const debugTitle = BaseItemDto.Name;

  if (!BaseItemDto.UserData) {
    console.warn(`Library item "${debugTitle}" is missing UserData`);
    return undefined;
  }

  const { PlaybackPositionTicks, PlayCount } = BaseItemDto.UserData;

  const { Tmdb, Tvdb, Imdb } = BaseItemDto.ProviderIds || {};
  if (!Tmdb && !Tvdb && !Imdb) {
    console.warn(
      `Library item "${debugTitle}" is missing all known IDs (tmdb, tvdb, imdb)`
    );
    return undefined;
  }

  return {
    tmdbId: Tmdb ?? undefined,
    tvdbId: Tvdb ?? undefined,
    imdbId: Imdb ?? undefined,
    // todo: add series name, season number, episode number? etc.
    debugTitle: BaseItemDto.Name!,
    // TOOD: handle undefined PlayCount?
    viewCount: PlayCount ?? 0,
    viewOffset: PlaybackPositionTicks
      ? getOffsetInMs(PlaybackPositionTicks)
      : undefined,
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

    return (
      items.data.Items?.map(getLibraryItem).filter(
        (item) => item !== undefined
      ) ?? []
    );
  }

  public async close() {
    endSession(this.api);
  }
}
