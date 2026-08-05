#!/usr/bin/env node
/**
 * Backup — `npm run backup`
 *
 * Snapshots the database and uploaded media into ./backups/<timestamp>/.
 *
 * Deliberately dependency-free and deliberately simple: a backup script that needs
 * its own dependency tree is a backup script that stops working. For Postgres it
 * shells out to `pg_dump`, which is the tool that actually understands the format.
 *
 * This is a local convenience, NOT a backup strategy. See docs/MAINTENANCE.md —
 * a copy on the same disk as the original is not a backup.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// Minimal .env reader — avoids a dotenv dependency in a script that must not break.
const readEnv = () => {
  const file = path.join(root, '.env')
  if (!fs.existsSync(file)) return {}
  return Object.fromEntries(
    fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => {
        const index = line.indexOf('=')
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()]
      }),
  )
}

const env = { ...readEnv(), ...process.env }
const databaseUri = env.DATABASE_URI ?? 'file:./kineta.db'

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
const target = path.join(root, 'backups', stamp)
fs.mkdirSync(target, { recursive: true })

const log = (message) => process.stdout.write(`  ${message}\n`)
const bytes = (n) =>
  n > 1e9 ? `${(n / 1e9).toFixed(2)} GB` : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`

process.stdout.write(`\nKINETA — backup\n${'─'.repeat(46)}\n`)

// --- Database --------------------------------------------------------------
if (databaseUri.startsWith('file:')) {
  const source = path.resolve(root, databaseUri.replace('file:', ''))

  if (!fs.existsSync(source)) {
    log(`No database at ${source} — nothing to back up.`)
  } else {
    const destination = path.join(target, 'kineta.db')
    fs.copyFileSync(source, destination)

    // SQLite in WAL mode keeps recent writes in a sidecar file. Copying the .db
    // alone can silently lose the most recent transactions.
    for (const suffix of ['-wal', '-shm']) {
      if (fs.existsSync(source + suffix)) {
        fs.copyFileSync(source + suffix, destination + suffix)
        log(`Copied sidecar ${suffix}`)
      }
    }

    log(`Database  ${bytes(fs.statSync(destination).size)}`)
  }
} else if (databaseUri.startsWith('postgres')) {
  const destination = path.join(target, 'kineta.sql')
  try {
    execFileSync('pg_dump', ['--no-owner', '--no-privileges', '-f', destination, databaseUri], {
      stdio: 'inherit',
    })
    log(`Database  ${bytes(fs.statSync(destination).size)}`)
  } catch {
    log('pg_dump failed or is not installed — install the PostgreSQL client tools.')
    process.exitCode = 1
  }
} else {
  log(`Unrecognised DATABASE_URI scheme. Back this database up manually.`)
  process.exitCode = 1
}

// --- Media -----------------------------------------------------------------
const mediaDir = path.join(root, 'public', 'media')

if (fs.existsSync(mediaDir)) {
  const destination = path.join(target, 'media')
  fs.cpSync(mediaDir, destination, { recursive: true })

  let count = 0
  let size = 0
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else {
        count += 1
        size += fs.statSync(full).size
      }
    }
  }
  walk(destination)
  log(`Media     ${count} files, ${bytes(size)}`)
} else {
  log('Media     stored remotely (S3/R2) — back it up with your provider’s tooling.')
}

// --- Manifest --------------------------------------------------------------
fs.writeFileSync(
  path.join(target, 'manifest.json'),
  JSON.stringify(
    {
      createdAt: new Date().toISOString(),
      databaseKind: databaseUri.split(':')[0],
      node: process.version,
      note: 'Restore instructions: docs/MAINTENANCE.md',
    },
    null,
    2,
  ),
)

process.stdout.write(`${'─'.repeat(46)}\n`)
log(`Saved to backups/${stamp}`)
process.stdout.write(
  '\n  This is a local snapshot. Copy it off this machine —\n' +
    '  a backup on the same disk as the original is not a backup.\n' +
    '  Then test a restore. See docs/MAINTENANCE.md.\n\n',
)
