// Counts questions so nobody can run past Gemini's free tier. Cloudflare creates this small store
// for you on the first deploy (a Durable Object with its own SQLite database, free on Workers Free).
//
// It keeps:
// - one row per question in the last day, under a keyed hash of the visitor's address (never the
//   address itself), deleted after a day;
// - one counter per day for the site-wide daily cap, deleted after a week;
// - a random secret, made once, used to hash addresses and sign the bot's answers.
import { DurableObject } from 'cloudflare:workers';

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_MS = 10 * 60 * 1000;

export class ChatLimits extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS hits (visitor TEXT NOT NULL, at INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS hits_visitor_at ON hits (visitor, at);
      CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, count INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);`);
  }

  /** The Worker's own random secret, made on first use. */
  secret() {
    const row = this.sql.exec('SELECT value FROM settings WHERE name = ?', 'secret').toArray()[0];
    if (row) return row.value;
    const value = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
    this.sql.exec('INSERT INTO settings (name, value) VALUES (?, ?)', 'secret', value);
    return value;
  }

  /** Counts one question. Returns null when it may go ahead, else the name of the limit it hit. */
  admit(visitor, now, today, weekAgo, limits) {
    this.sql.exec('DELETE FROM hits WHERE at < ?', now - DAY_MS);
    this.sql.exec('DELETE FROM days WHERE day < ?', weekAgo);
    const seen = this.sql.exec('SELECT COUNT(*) AS day, COALESCE(SUM(at > ?), 0) AS recent FROM hits WHERE visitor = ?', now - WINDOW_MS, visitor).one();
    if (seen.day >= limits.messagesPerVisitorPerDay) return 'visitorDay';
    if (seen.recent >= limits.messagesPerVisitorPer10Minutes) return 'rate';
    this.sql.exec('INSERT INTO hits (visitor, at) VALUES (?, ?)', visitor, now);
    const { count } = this.sql.exec('INSERT INTO days (day, count) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET count = count + 1 RETURNING count', today).one();
    return count > limits.dailyCap ? 'daily' : null;
  }
}
