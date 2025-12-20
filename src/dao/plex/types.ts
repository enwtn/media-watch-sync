export interface PlexClientOptions {
  clientId: string;
  token: string;
  serverURL: string;
}

export enum MediaType {
  Episode = 4,
}

export interface Metadata {
  ratingKey: string;
  title: string;
  Guid?: { id: string }[];
}

export interface GetLibraryItemsOptions {
  MediaQuery?: {
    type?: MediaType;
  };
}

export interface GetLibraryItemsResponse {
  MediaContainer: {
    size: number;
    Metadata?: Metadata[];
  };
}
