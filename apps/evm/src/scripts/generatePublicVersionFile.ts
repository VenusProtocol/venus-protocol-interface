#!/usr/bin/env tsx
import { execSync } from 'node:child_process';
import * as path from 'node:path';
import { searchForWorkspaceRoot } from 'vite';

import writeFile from 'utilities/writeFile';

const getCommitSha = () => {
  if (process.env.VERCEL_GIT_COMMIT_SHA) {
    return process.env.VERCEL_GIT_COMMIT_SHA;
  }

  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'local';
  }
};

const getAppVersion = () => {
  const now = new Date();
  const pad = (value: number) => `${value}`.padStart(2, '0');
  const date = `${now.getUTCFullYear()}.${now.getUTCMonth() + 1}.${now.getUTCDate()}`;
  const time = `${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}`;

  return `${date}+${time}.${getCommitSha().slice(-4)}`;
};

const generatePublicVersionFile = async () => {
  const version = getAppVersion();
  const workspaceRoot = searchForWorkspaceRoot(__dirname);

  writeFile({
    outputPath: path.join(workspaceRoot, './apps/evm/src/constants/version.ts'),
    content: `export const version = '${version}';`,
  });

  const outputPath = path.join(workspaceRoot, './apps/evm/public/version.json');

  writeFile({
    outputPath,
    content: JSON.stringify({
      version,
    }),
  });

  return outputPath;
};

console.log('Generating public version file...');

generatePublicVersionFile()
  .then(outputPath => console.log(`Finished generating public version file at: ${outputPath}`))
  .catch(console.error);
