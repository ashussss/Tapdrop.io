# Tapdrop autopilot

Posts to the Tapdrop LinkedIn and Facebook Pages, and to the signed-in person's LinkedIn profile (LINKEDIN_PERSONAL=0 turns that off), three times a day, on Vercel's free plan. Nobody has to be awake.

1. Reads this week's headlines about file sharing, QR codes, privacy, freelancing, CVs, photos and chat apps (`lib/trends.js`).
2. Writes a post with Groq's free tier, from `lib/facts.js` only (`lib/write.js`). No key, no quota, or nothing that passes the checks: it uses one of the ready posts in `data/bank.json`, picked by which topic is busiest.
3. Checks it (`lib/check.js`): lengths, invented numbers, hype words, links, characters LinkedIn treats as markup.
4. Draws a card, list, steps or carousel (`lib/draw.js`), or makes a 12 to 15 second video with voice and music (`lib/video.js`, `lib/voice.js`, `lib/audio.js`).
5. Posts through Composio (`lib/publish.js`). The Facebook Page is the memory: recent posts are read back so nothing repeats.

| Slot | Time, IST | What |
|---|---|---|
| 1 | 9:30 to 10:30 AM | Infographic or carousel |
| 2 | 1:30 to 2:30 PM | Video |
| 3 | 7:30 to 8:30 PM | Card |

Vercel's free plan starts a cron at any minute inside the hour.

## What kind of post

Three kinds in four are there to be enjoyed, not to sell: `fun` (jokes about files and offices), `learn` (one checked fact or trick) and `talk` (a question or quiz). The fourth is `product`, written as before. The order is `KINDS` in `lib/write.js`; a day never has the same kind twice.

- `data/play.json` holds the ready ones. They go first. When all of a kind were posted lately, the writer makes a new one from a line in `lib/know.js`, which lists checked facts with their source.
- `lib/check.js` rejects a fun, learn or talk post that mentions Tapdrop or carries a link. The logo is on the picture.
- `film(post, seed, log, { tall: true })` makes a 1080x1920 video for Shorts, Reels and TikTok. `PLAY=1 TALL=1 node test/out.mjs film` renders them.

## Settings (Vercel project, Environment Variables; redeploy after a change)

| Name | What |
|---|---|
| `COMPOSIO_API_KEY` | Project API key from dashboard.composio.dev. Needed to post. |
| `GROQ_API_KEY` | From console.groq.com/keys, free tier. Without it only the ready posts are used. |
| `LIVE` | `1` turns posting on. Anything else is a dry run. |
| `CRON_SECRET`, `SETUP_KEY` | Random. The first is sent by Vercel's crons, the second opens the two pages below. |
| `LINKEDIN_VERSION` | LinkedIn API month, `202611`. LinkedIn retires versions after about a year, so raise it in autumn 2027. |

- `/api/connect?key=SETUP_KEY` connects LinkedIn and Facebook, with a fresh link on every tap.
- `/api/preview?key=SETUP_KEY&slot=2` makes a post and shows it without posting. `&file=1` returns the picture or video, `&day=1` is tomorrow's.

Facts or prices changed on the site? Change `lib/facts.js` and `data/bank.json` too.

`npm test` runs the checks. `node test/out.mjs stills` and `node test/out.mjs film` render the ready posts into `out/`.

Pinterest: connect it on /api/connect with the account that owns the TapDrop board. Pins go to the board named TapDrop (or PINTEREST_BOARD_ID).

With BUFFER_API_KEY set, every channel connected in Buffer is posted to as well: the LinkedIn company Page, Pinterest (board named TapDrop), Instagram and so on. Facebook is skipped there because it is posted directly. The free plan allows 3 channels.
