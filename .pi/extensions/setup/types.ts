export type ProviderName = 'github' | 'notion';

export type ProviderMetadata = {
  connectedAtMs: number;
  accountName?: string;
  scopes?: string[];
  url?: string;
};

export type SetupState = {
  version: number;
  promptDismissed: boolean;
  providers: Partial<Record<ProviderName, ProviderMetadata>>;
};

export type StoredCredentials = {
  github?: { token: string };
};

export type CommandResult = {
  code: number;
  stdout: string;
  stderr: string;
};

export type GitHubSearchRepositoriesParams = {
  query: string;
  limit?: number;
};

export type GitHubSearchIssuesParams = {
  query: string;
  repo?: string;
  limit?: number;
};

export type GitHubReadFileParams = {
  owner: string;
  repo: string;
  path: string;
  ref?: string;
};

export type NotionSearchPagesParams = {
  query: string;
  limit?: number;
};

export type NotionReadPageParams = {
  pageId: string;
};

export type NotionReadIssueParams = {
  issueKey: string;
};

export type NotionDataSourceSearchResponse = {
  results: Array<{
    id: string;
    properties: Record<string, { type: string; unique_id?: { prefix?: string | null } }>;
  }>;
};

export type NotionDataSourceQueryResponse = {
  results: Array<{ id: string }>;
};

export type NotionUserMeResponse = {
  id?: string;
  name?: string;
  workspace_name?: string;
  workspace_id?: string;
  bot?: {
    workspace_name?: string;
    workspace_id?: string;
  };
  person?: {
    email?: string;
  };
};

export type NotionCliApiResult = { ok: true; payload: unknown } | { ok: false; message: string };
