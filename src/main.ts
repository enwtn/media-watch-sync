import { JellyfinLibraryService } from "./dao/jellyfin/library";
import { getAuthenticatedApi as getAuthenticatedJellyfinClient } from "./dao/jellyfin/client";
import { insertItems } from "./dao/db/client";
import { Kysely } from "kysely";
import { DbSchema } from "./dao/db/types";
import { getAuthenticatedPlexClient } from "./dao/plex/client";
import { PlexLibraryService } from "./dao/plex/library";

export async function main(dbClient: Kysely<DbSchema>) {
  // const jellyfinApi = await getAuthenticatedJellyfinClient();
  // const jellyfinLibrary = new JellyfinLibraryService(jellyfinApi);

  // const items = await jellyfinLibrary.getTvShows();
  // console.log(`Fetched ${items.length} TV show episodes from Jellyfin`);

  // await insertItems(dbClient, items);
  // console.log(`Inserted ${items.length} items into the database`);

  const plexApi = await getAuthenticatedPlexClient();
  const plexLibrary = new PlexLibraryService(plexApi);

  const items = await plexLibrary.getTvShows();
  await insertItems(dbClient, items);
}
