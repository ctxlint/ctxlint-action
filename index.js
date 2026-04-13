const core = require('@actions/core');
const exec = require('@actions/exec');

async function run() {
  const inputPath = core.getInput('path') || '.';
  const strict = core.getInput('strict') === 'true';
  const failOnWarnings = core.getInput('fail-on-warnings') === 'true';
  const isStrict = strict || failOnWarnings;

  const args = ['@ctxlint/ctxlint', 'check', inputPath];
  if (isStrict) {
    args.push('--strict');
  }

  let output = '';
  const options = {
    listeners: {
      stdout: (data) => { output += data.toString(); },
      stderr: (data) => { output += data.toString(); },
    },
    ignoreReturnCode: true,
  };

  core.info(`Running: npx ${args.join(' ')}`);
  const exitCode = await exec.exec('npx', args, options);

  core.setOutput('exit-code', exitCode.toString());

  // Try to parse issue count from output, fall back to binary 0/1
  const match = output.match(/(\d+)\s+issue/i);
  const issuesFound = match ? match[1] : (exitCode !== 0 ? '1' : '0');
  core.setOutput('issues-found', issuesFound);

  if (exitCode !== 0) {
    core.setFailed('ctxlint found issues. See log above.');
  } else {
    core.info('ctxlint passed — no issues found.');
  }
}

run().catch((err) => core.setFailed(err.message));
