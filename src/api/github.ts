import { client } from "./client";
import type {
  Repository,
  SearchResponse,
  SortField,
  SortOrder,
} from "../types/github";

export interface SearchParams {
  q: string;
  sort: SortField;
  order: SortOrder;
}

export const searchRepositories = async (
  params: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResponse> => {
  const { data } = await client.get<SearchResponse>("/search/repositories", {
    params: { per_page: 30, ...params },
    signal,
  });
  return data;
};

export const getRepository = async (
  owner: string,
  name: string,
  signal?: AbortSignal,
): Promise<Repository> => {
  const { data } = await client.get<Repository>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
    { signal },
  );
  return data;
};
