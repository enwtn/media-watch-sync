import { config } from "../../config";
import { getClientId } from "../../utils/client-id";
import {
  GetLibraryItemsOptions,
  GetLibraryItemsResponse,
  PlexClientOptions,
} from "./types";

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

  private async request<ResponseType>(
    path: string,
    params: URLSearchParams
  ): Promise<ResponseType> {
    const url = `${this.options.serverURL}${path}?${params}`;

    const result = await fetch(url, {
      headers: this.headers,
    });

    if (!result.ok) {
      throw new Error(
        `Plex API request failed: ${result.status} ${result.statusText}`
      );
    }
    return (await result.json()) as ResponseType;
  }

  public async getLibraryItems(options: GetLibraryItemsOptions) {
    return this.request<GetLibraryItemsResponse>(
      "/library/all",
      new URLSearchParams({
        type: String(options.MediaQuery?.type),
        includeGuids: "1",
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
