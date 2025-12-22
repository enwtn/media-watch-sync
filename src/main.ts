import { JellyfinLibraryService } from "./dao/jellyfin/library";
import { getAuthenticatedApi as getAuthenticatedJellyfinClient } from "./dao/jellyfin/client";
import { getItemsToUpdate, upsertItems } from "./dao/db/client";
import { Kysely } from "kysely";
import { DbSchema } from "./dao/db/types";
import { getAuthenticatedPlexClient } from "./dao/plex/client";
import { PlexLibraryService } from "./dao/plex/library";

export async function main(dbClient: Kysely<DbSchema>) {
  const jellyfinApi = await getAuthenticatedJellyfinClient();
  const jellyfinLibrary = new JellyfinLibraryService(jellyfinApi);

  const jellyfinItems = await jellyfinLibrary.getTvShows();
  await upsertItems(dbClient, jellyfinItems);

  await jellyfinLibrary.close();

  const plexApi = await getAuthenticatedPlexClient();
  const plexLibrary = new PlexLibraryService(plexApi);

  const plexItems = await plexLibrary.getTvShows();
  await upsertItems(dbClient, plexItems);

  const toUpdate = await getItemsToUpdate(dbClient, "plex");
  console.log(toUpdate);
  console.log(`Found ${toUpdate.length} items to update`);

  // for (const item of toUpdate) {
  //   await plexLibrary.updateItemStatus(
  //     item.plexId!,
  //     item.plexItemState!,
  //     item.jellyfinItemState!
  //   );
  // }

  // await plexLibrary.close();
}
