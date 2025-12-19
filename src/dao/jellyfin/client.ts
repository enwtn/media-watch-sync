import { Api, Jellyfin } from "@jellyfin/sdk";
import { getUserApi, getSessionApi } from "@jellyfin/sdk/lib/utils/api";
import { hostname } from "os";
// TODO: #/ -- built in to node?
import { config } from "../../config";

const jellyfin = new Jellyfin({
  clientInfo: {
    name: "PlexJellyfinSync",
    version: "0.0.1",
  },
  deviceInfo: {
    name: hostname(),
    id: "todo-this-id-should-be-unique-and-persistent",
  },
});

export async function getAuthenticatedApi() {
  const jellyfinApi = jellyfin.createApi(config.url);

  await getUserApi(jellyfinApi).authenticateUserByName({
    authenticateUserByName: { Username: config.username, Pw: config.password },
  });

  return jellyfinApi;
}

export async function endSession(api: Api) {
  await getSessionApi(api).reportSessionEnded();
}
