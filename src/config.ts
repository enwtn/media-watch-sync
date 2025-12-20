import packageJson from "../package.json";
import "dotenv/config";

export const config = {
  appVersion: packageJson.version,
  appId: "MediaWatchSync",

  jellyfin: {
    url: process.env.JELLYFIN_URL!,
    username: process.env.JELLYFIN_USERNAME!,
    password: process.env.JELLYFIN_PASSWORD!,
  },

  plex: {
    token: process.env.PLEX_TOKEN!,
    url: process.env.PLEX_URL!,
  },
};
