import type { ExtensionAPI, ExtensionContext } from '@earendil-works/pi-coding-agent';
import { Type } from 'typebox';
import {
  NOTION_CLI_INSTALL_COMMAND,
  NOTION_ISSUES_DATA_SOURCE_NAME,
  NOTION_ISSUE_ID_PREFIX,
} from '../constants';
import type {
  NotionCliApiResult,
  NotionDataSourceQueryResponse,
  NotionDataSourceSearchResponse,
  NotionReadIssueParams,
  NotionReadPageParams,
  NotionSearchPagesParams,
  NotionUserMeResponse,
  ProviderMetadata,
  SetupState,
} from '../types';
import {
  limit,
  runCommand,
  runInteractiveCommand,
  runInteractiveShellCommand,
  textResult,
  truncate,
} from '../utils';

export class NotionIntegration {
  registerTools(pi: ExtensionAPI) {
    pi.registerTool({
      name: 'notion_search_pages',
      label: 'Notion Search Pages',
      description: 'Search Notion pages using the connected Notion CLI session.',
      promptSnippet: 'Search Notion pages with read-only access',
      promptGuidelines: ['Use notion_search_pages only for read-only Notion lookups.'],
      parameters: Type.Object({
        query: Type.String({ description: 'Search query' }),
        limit: Type.Optional(Type.Number({ description: 'Maximum number of results, up to 20' })),
      }),
      execute: async (_toolCallId, params) => this.searchPages(params),
    });

    pi.registerTool({
      name: 'notion_read_page',
      label: 'Notion Read Page',
      description:
        'Read Notion page metadata and first-level blocks using the connected Notion CLI session.',
      promptSnippet: 'Read Notion pages with read-only access',
      promptGuidelines: ['Use notion_read_page only to read Notion content.'],
      parameters: Type.Object({
        pageId: Type.String({ description: 'Notion page ID' }),
      }),
      execute: async (_toolCallId, params) => this.readPage(params),
    });

    pi.registerTool({
      name: 'notion_read_issue',
      label: 'Notion Read Issue',
      description: 'Read a Venus Protocol issue by its key using the connected Notion CLI session.',
      promptSnippet: 'Read Venus Protocol issues from Notion with read-only access',
      promptGuidelines: ['Use notion_read_issue to look up a ticket when you have its VPD key.'],
      parameters: Type.Object({
        issueKey: Type.String({ description: 'Issue key, for example VPD-123' }),
      }),
      execute: async (_toolCallId, params) => this.readIssue(params),
    });
  }

  async setup(ctx: ExtensionContext): Promise<ProviderMetadata | undefined> {
    if (!(await this.ensureCliInstalled(ctx))) {
      return undefined;
    }

    let profile = await this.getCliProfile();
    if (!profile) {
      const shouldLogin = await ctx.ui.confirm(
        'Notion login',
        'Notion CLI is not authenticated. Run ntn login now?',
      );
      if (!shouldLogin) {
        return undefined;
      }

      ctx.ui.notify('Starting Notion CLI login in the terminal...', 'info');
      await runInteractiveCommand('ntn', ['login']);
      profile = await this.getCliProfile();
    }

    if (!profile) {
      throw new Error('Notion CLI authentication did not complete.');
    }

    return {
      connectedAtMs: Date.now(),
      accountName: this.accountName(profile),
      url: 'https://notion.so',
    };
  }

  async statusLine(state: SetupState) {
    const metadata = state.providers.notion;
    const profile = await this.getCliProfile();
    if (!profile && !metadata) {
      return 'notion: not connected';
    }

    const account = metadata?.accountName || (profile ? this.accountName(profile) : 'via ntn');
    return `notion: connected (${account})`;
  }

  private async ensureCliInstalled(ctx: ExtensionContext) {
    const result = await runCommand('ntn', ['--version']);
    if (result.code === 0) {
      return true;
    }

    const shouldInstall = await ctx.ui.confirm(
      'Install Notion CLI',
      `Notion CLI is not installed. Run ${NOTION_CLI_INSTALL_COMMAND} now?`,
    );
    if (!shouldInstall) {
      return false;
    }

    ctx.ui.notify('Installing Notion CLI in the terminal...', 'info');
    await runInteractiveShellCommand(NOTION_CLI_INSTALL_COMMAND);

    const installedResult = await runCommand('ntn', ['--version']);
    if (installedResult.code === 0) {
      return true;
    }

    throw new Error('Notion CLI install completed, but ntn is still unavailable in PATH.');
  }

  private async getCliProfile() {
    const response = await this.runCliApi('v1/users/me', [], 'Notion profile');
    if (response.ok === false) {
      return undefined;
    }

    return response.payload as NotionUserMeResponse;
  }

  private accountName(profile: NotionUserMeResponse) {
    return (
      profile.workspace_name ||
      profile.bot?.workspace_name ||
      profile.name ||
      profile.person?.email ||
      profile.workspace_id ||
      profile.bot?.workspace_id ||
      profile.id ||
      'Notion workspace'
    );
  }

  private async runCliApi(
    path: string,
    args: string[],
    label: string,
  ): Promise<NotionCliApiResult> {
    const result = await runCommand('ntn', ['api', path, ...args]);
    if (result.code !== 0) {
      return { ok: false, message: result.stderr.trim() || `${label} failed.` };
    }

    try {
      return { ok: true, payload: JSON.parse(result.stdout) as unknown };
    } catch {
      throw new Error(`${label} returned invalid JSON: ${truncate(result.stdout)}`);
    }
  }

  private async searchPages(params: NotionSearchPagesParams) {
    const body = {
      query: params.query,
      page_size: limit(params.limit),
      filter: { property: 'object', value: 'page' },
    };
    const cliResult = await this.runCliApi(
      'v1/search',
      ['--data', JSON.stringify(body)],
      'Notion search',
    );
    if (cliResult.ok === false) {
      return textResult(`Notion CLI request failed: ${cliResult.message}`);
    }

    return textResult(truncate(JSON.stringify(cliResult.payload, undefined, 2)));
  }

  private async readPage(params: NotionReadPageParams) {
    const pageResult = await this.runCliApi(`v1/pages/${params.pageId}`, [], 'Notion page read');
    if (pageResult.ok === false) {
      return textResult(`Notion CLI request failed: ${pageResult.message}`);
    }

    const blocksResult = await this.runCliApi(
      `v1/blocks/${params.pageId}/children`,
      ['page_size==50'],
      'Notion block read',
    );
    if (blocksResult.ok === false) {
      throw new Error(blocksResult.message);
    }

    return textResult(
      truncate(
        JSON.stringify({ page: pageResult.payload, blocks: blocksResult.payload }, undefined, 2),
      ),
    );
  }

  private async readIssue(params: NotionReadIssueParams) {
    const issueNumber = params.issueKey
      .trim()
      .match(new RegExp(`^${NOTION_ISSUE_ID_PREFIX}-(\\d+)$`, 'i'))?.[1];
    if (!issueNumber) {
      return textResult(
        `Invalid issue key: ${params.issueKey}. Expected ${NOTION_ISSUE_ID_PREFIX}-<number>.`,
      );
    }

    const searchResult = await this.runCliApi(
      'v1/search',
      [
        '--data',
        JSON.stringify({
          query: NOTION_ISSUES_DATA_SOURCE_NAME,
          page_size: 100,
          filter: { property: 'object', value: 'data_source' },
        }),
      ],
      'Notion issues search',
    );
    if (searchResult.ok === false) {
      return textResult(`Notion CLI request failed: ${searchResult.message}`);
    }

    const issuesSource = this.findIssuesSource(
      searchResult.payload as NotionDataSourceSearchResponse,
    );
    if (!issuesSource) {
      return textResult('The Notion issues database was not found or is not accessible.');
    }

    const queryResult = await this.runCliApi(
      `v1/data_sources/${issuesSource.id}/query`,
      [
        '--data',
        JSON.stringify({
          page_size: 1,
          filter: {
            property: issuesSource.idProperty,
            unique_id: { equals: Number(issueNumber) },
          },
        }),
      ],
      'Notion issue query',
    );
    if (queryResult.ok === false) {
      return textResult(`Notion CLI request failed: ${queryResult.message}`);
    }

    const [issue] = (queryResult.payload as NotionDataSourceQueryResponse).results;
    if (!issue) {
      return textResult(`Issue ${params.issueKey} was not found in Notion.`);
    }

    return this.readPage({ pageId: issue.id });
  }

  private findIssuesSource(response: NotionDataSourceSearchResponse) {
    return response.results
      .map(({ id, properties }) => ({
        id,
        idProperty: Object.keys(properties).find(
          name => properties[name].unique_id?.prefix === NOTION_ISSUE_ID_PREFIX,
        ),
      }))
      .find(source => source.idProperty);
  }
}
