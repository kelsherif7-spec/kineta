#!/usr/bin/env node
/**
 * TEMPORARY build diagnostic.
 *
 * Netlify exposes build logs only through the browser UI — there is no API
 * endpoint, and `netlify watch` does not stream them. When a build fails with
 * nothing but "exit code 2", that leaves no way to find the cause remotely.
 *
 * This script runs each build step in turn, captures stdout and stderr, writes
 * the result into the publish directory, and **always exits 0** — so the deploy
 * succeeds and the log can simply be fetched over HTTP.
 *
 * Remove this and restore the real build command once the cause is found.
 */
import { execSync } from 'node:child_process'
import fs from 'node:fs'

fs.mkdirSync('diag', { recursive: true })

let log = `KINETA build diagnostic — ${new Date().toISOString()}\n`

const run = (label, cmd) => {
  log += `\n${'='.repeat(70)}\n### ${label}\n$ ${cmd}\n${'-'.repeat(70)}\n`
  try {
    const out = execSync(cmd, {
      encoding: 'utf8',
      stdio: 'pipe',
      maxBuffer: 64 * 1024 * 1024,
      env: process.env,
    })
    log += (out || '(no output)').slice(-10000)
    log += `\n>>> OK\n`
    return true
  } catch (error) {
    log += `${(error.stdout || '').slice(-10000)}\n`
    log += `--- stderr ---\n${(error.stderr || '').slice(-10000)}\n`
    log += `>>> FAILED (exit ${error.status})\n`
    return false
  }
}

// Environment first — most "works locally" failures are environmental.
run('environment', 'node -v && npm -v && echo "platform: $(uname -a)"')
run(
  'env vars present (values not printed)',
  'node -e "' +
    "['DATABASE_URI','PAYLOAD_SECRET','NEXT_PUBLIC_SERVER_URL','S3_BUCKET','S3_ENDPOINT','S3_ACCESS_KEY_ID','S3_SECRET_ACCESS_KEY','S3_REGION']" +
    '.forEach(k => console.log(k.padEnd(24) + (process.env[k] ? \\"SET\\" : \\"MISSING\\")))"',
)
run('sharp loads on this platform', 'node -e "require(\'sharp\'); console.log(\'sharp OK\')"')
run('import map', 'npx payload generate:importmap')
run('migrations', 'npx payload migrate')
run('next build', 'npx next build')

fs.writeFileSync('diag/build.log', log)
fs.writeFileSync(
  'diag/index.html',
  `<!doctype html><meta charset="utf-8"><title>build diagnostic</title>` +
    `<pre style="font:12px/1.4 ui-monospace,monospace;white-space:pre-wrap">${log
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')}</pre>`,
)

process.stdout.write('\nDiagnostic written to diag/build.log\n')
process.exit(0)
