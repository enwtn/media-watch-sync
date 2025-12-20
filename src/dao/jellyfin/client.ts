import { Api, Jellyfin } from "@jellyfin/sdk";
import { getUserApi, getSessionApi } from "@jellyfin/sdk/lib/utils/api";
import { hostname } from "os";
// TODO: #/ -- built in to node?
import { config } from "../../config";
import { getClientId } from "../../utils/client-id";

const jellyfin = new Jellyfin({
  clientInfo: {
    name: config.appId,
    version: config.appVersion,
  },
  deviceInfo: {
    name: hostname(),
    id: getClientId(),
  },
});

export async function getAuthenticatedApi() {
  const { url, username, password } = config.jellyfin;

  const jellyfinApi = jellyfin.createApi(url);

  await getUserApi(jellyfinApi).authenticateUserByName({
    authenticateUserByName: { Username: username, Pw: password },
  });

  return jellyfinApi;
}

export async function endSession(api: Api) {
  await getSessionApi(api).reportSessionEnded();
}
