export interface SuggestedPerson {
  id: number;
  username: string;
  avatar: string | null;
}

export type DiscoveryListState = "loading" | "ready" | "empty" | "error";

export interface DiscoveryList {
  viewerId: number;
  items: SuggestedPerson[];
  state: DiscoveryListState;
}

export interface DiscoverPeopleResponse {
  items: SuggestedPerson[];
}
