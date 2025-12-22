import { config } from "../../config";
import { getClientId } from "../../utils/client-id";
import {
  GetLibraryItemsOptions,
  GetLibraryItemsResponse,
  PlexClientOptions,
} from "./types";

const LIBRARY_IDENTIFIER = "com.plexapp.plugins.library";

// only implements what we need
export class PlexClient {
  private options: PlexClientOptions;
  private headers: Headers;

  constructor(options: PlexClientOptions) {
    this.options = options;

    this.headers = new Headers({
      "X-Plex-Client-Identifier": options.clientId,
      "X-Plex-Token": options.token,
      Accept: "application/json",
    });
  }

  private async request(
    path: string,
    params: URLSearchParams
  ): Promise<Response> {
    const url = `${this.options.serverURL}${path}?${params}`;

    const result = await fetch(url, {
      headers: this.headers,
    });

    if (!result.ok) {
      const errorBody = await result.text().catch(() => null);
      if (errorBody) {
        console.error(
          `Plex API error, status: ${result.status}, body:`,
          errorBody
        );
      }
      throw new Error(`Plex API request failed: ${result.status}`);
    }

    return result;
  }

  public async getLibraryItems(
    options: GetLibraryItemsOptions
  ): Promise<GetLibraryItemsResponse> {
    const response = await this.request(
      "/library/all",
      new URLSearchParams({
        type: String(options.MediaQuery?.type),
        includeGuids: "1",
      })
    );

    return response.json();
  }

  public async setWatchProgress(
    ratingKey: string,
    time: number
  ): Promise<void> {
    await this.request(
      "/:/progress",
      new URLSearchParams({
        key: ratingKey,
        time: String(time),
        identifier: LIBRARY_IDENTIFIER,
      })
    );
  }

  public async markWatched(ratingKey: string): Promise<void> {
    await this.request(
      "/:/scrobble",
      new URLSearchParams({
        key: ratingKey,
        identifier: LIBRARY_IDENTIFIER,
      })
    );
  }
}

export async function getAuthenticatedPlexClient() {
  const { token, url: serverURL } = config.plex;

  return new PlexClient({
    clientId: getClientId(),
    token,
    serverURL,
  });
}
