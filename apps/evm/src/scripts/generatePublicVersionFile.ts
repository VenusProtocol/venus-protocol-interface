#!/usr/bin/env tsx
import * as path from 'node:path';
import { searchForWorkspaceRoot } from 'vite';

import getAppVersion from 'utilities/getAppVersion';
import getCommitSha from 'utilities/getCommitSha';
import writeFile from 'utilities/writeFile';

const generatePublicVersionFile = async () => {
  const version = getAppVersion({ buildDate: new Date(), commitSha: getCommitSha() });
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
