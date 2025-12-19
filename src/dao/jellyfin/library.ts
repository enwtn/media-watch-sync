import { Api } from "@jellyfin/sdk";
import { getItemsApi } from "@jellyfin/sdk/lib/utils/api";
import { LibraryItem, LibraryService } from "../library";
import { BaseItemDto } from "@jellyfin/sdk/lib/generated-client/models";
import { endSession } from "./client";

export function getLibraryItem(BaseItemDto: BaseItemDto): LibraryItem {
  return {
    tmdbId: BaseItemDto.ProviderIds?.Tmdb,
    tvdbId: BaseItemDto.ProviderIds?.Tvdb,
    imdbId: BaseItemDto.ProviderIds?.Imdb,
    // todo: add series name, season number, episode number? etc.
    debugTitle: BaseItemDto.Name,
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

    return items.data.Items.map(getLibraryItem);
  }

  public async close() {
    endSession(this.api);
  }
}
