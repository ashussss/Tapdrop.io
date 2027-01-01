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

## Settings (Vercel project, Environment Variables; redeploy after a change)

| Name | What |
|---|---|
| `COMPOSIO_API_KEY` | Project API key from dashboard.composio.dev. Needed to post. |
| `COMPOSIO_YOUTUBE_AUTH_CONFIG` | Optional. Id (`ac_...`) of a Composio YouTube auth config that holds our own Google app, for our own upload quota. |
| `GROQ_API_KEY` | From console.groq.com/keys, free tier. Without it only the ready posts are used. |
| `LIVE` | `1` turns posting on. Anything else is a dry run. |
| `CRON_SECRET`, `SETUP_KEY` | Random. The first is sent by Vercel's crons, the second opens the two pages below. |
| `LINKEDIN_VERSION` | LinkedIn API month, `202611`. LinkedIn retires versions after about a year, so raise it in autumn 2027. |

- `/api/connect?key=SETUP_KEY` connects LinkedIn and Facebook, with a fresh link on every tap.
- `/api/preview?key=SETUP_KEY&slot=2` makes a post and shows it without posting. `&file=1` returns the picture or video, `&day=1` is tomorrow's.

Facts or prices changed on the site? Change `lib/facts.js` and `data/bank.json` too.

`npm test` runs the checks. `node test/out.mjs stills` and `node test/out.mjs film` render the ready posts into `out/`.

Pinterest: connect it on /api/connect with the account that owns the TapDrop board. Pins go to the board named TapDrop (or PINTEREST_BOARD_ID).

With BUFFER_API_KEY set, every channel connected in Buffer is posted to as well: the LinkedIn company Page, Pinterest, Instagram and so on. Facebook is skipped there because it is posted directly. The free plan allows 3 channels. X gets the Facebook caption if it fits in 280 characters, otherwise the title and link, with up to 4 pictures or the video.

Content mix: each day one post teaches, one is for fun and one is about Tapdrop; the slot that gets each rotates daily.

`data/play.json` holds 33 hand-written know and fun posts. They are used every other day while unused ones remain; on the other days the writer makes a new one from `KNOWLEDGE` in `lib/facts.js` and the sourced facts in `lib/know.js`. They never mention Tapdrop in the caption.

`film(post, seed, log, { tall: true })` makes a 1080x1920 video for Shorts, Reels and TikTok. `PLAY=1 TALL=1 node test/out.mjs film` renders them.

## YouTube Shorts

`/api/shorts` puts one Short a day on @tapdropme, at 1:30 to 2:30 PM IST (`lib/youtube.js`), with four more tries until 7:30 PM; a try does nothing once a Short went up in the last 12 hours. It first uses the 17 ready videos in `shorts/`, in the order of `data/shorts.json`, which holds their titles, descriptions and tags. After that it writes and renders a new tall video each day, in the same know, fun, promo mix. The channel's own uploads are the memory, so don't rename a ready Short on YouTube or it will be posted again.

Two routes. If a YouTube channel is connected in either Buffer account, Buffer posts it (free plan: one Short every 24 hours). If not, Composio does, with YouTube connected on `/api/connect`; there any channel but TapDrop is refused. Composio's YouTube app shares one daily quota among all its users, and on 30 Dec 2026 it was used up by 5:47 PM IST. The quota starts again at midnight Pacific time (1:30 PM IST in winter, 12:30 PM in summer), which is why the first try is early.

Buffer's free plan has refused to publish to YouTube by itself since 31 Dec 2026, so Composio takes those runs.

To stop sharing Composio's quota, use our own Google app: in Google Cloud enable YouTube Data API v3, set the consent screen to External and publish it to production (in Testing the sign-in ends after 7 days), and make a Web client with the redirect address Composio shows. Put its id and secret in a YouTube auth config on dashboard.composio.dev, never in this repo. Add the config's id (`ac_...`) to Vercel as `COMPOSIO_YOUTUBE_AUTH_CONFIG`, redeploy, and connect YouTube again on `/api/connect`. Google gives each project 100 uploads a day, and since 2 Nov 2026 no longer forces uploads from unverified projects to private.

`/api/shorts?key=SETUP_KEY` shows what is next and by which route, `&live=1` posts it now.

Pinterest is search, so it does not get the Facebook caption as is. `lib/pinterest.js` picks the board by topic (eight boards, fun posts go to the humor one), adds the search phrase to the title, a keyword line to the caption and three hashtags. A new or renamed board must first be fetched in Buffer (composer, Pinterest, Refresh boards); until then the pin goes to TapDrop. `data/pins.json` holds 42 pins written for Pinterest searches: `/api/pins` posts one per board on its first run, then two a day at 3:30 PM IST until they run out (about 14 January 2027). Pin links carry utm_source=pinterest, so Google Analytics can count the visits. The `sign` format draws a table sign with a working QR code. `/api/pins?key=SETUP_KEY` shows what is next.

## TikTok

`/api/tiktok` puts one video a day on @tapdropme, at 9:30 to 10:30 PM IST (`lib/tiktok.js`), through Buffer. Composio's TikTok app is not audited by TikTok, so it can only post privately. Same videos as YouTube Shorts, ready ones first, then new ones. Buffer's sent posts are the memory. `/api/tiktok?key=SETUP_KEY` shows what is next, `&live=1` posts it.

TikTok is in a second Buffer account, whose API key is `BUFFER_API_KEY_2`. Channels of both accounts are used. Instagram is posted directly through Composio (`instagram` in `lib/publish.js`) once it is connected on `/api/connect`; before that it goes through Buffer.

The daily Tapdrop post takes turns: marketing, sales, FOMO (data/sell.json holds the ready sales and FOMO posts).

## YouTube tutorials

`/api/tutorial` puts one full-length video a week on @tapdropme, Thursdays at 3:30 to 4:30 PM IST (`lib/tutorials.js`). If that fails, for example on a used-up YouTube quota, it tries again at 4:30 and 7:30 PM, and then on Friday and Saturday. It takes the next one in `data/tutorials.json` whose title is not on the channel yet, so don't rename a tutorial on YouTube. When the list runs out it posts nothing. To add one, put the MP4 in `tutorials/` and add its title, description and tags to the list. `/api/tutorial?key=SETUP_KEY` shows what is next, `&live=1` posts it.

The PNG next to each video, with the same name, becomes its thumbnail (1280x720, under 2 MB). YouTube allows that only after the channel is phone-verified at youtube.com/verify; until then the video goes up without it.

## A different post on each network

Slots 2 and 3 use the platform packs in `data/packs.js` while an unused one is left. A pack is one idea with twelve kinds of opening between them (mistake, contrarian, myth, checklist, offer and so on), and every network gets its own words and its own picture or film: LinkedIn mostly pages to swipe, X short text or a wide picture, Instagram a Reel or carousel, Facebook a picture or a tall film. The finished files are in `packs/`; after a change run `node scripts/packs.js stills|video [id]`. The Facebook Page is the memory, as everywhere: a pack is used again only once it has left the Page's 50 newest posts, and if the Page can't be read no pack is used.

All other posts go through `adapt` in `lib/packs.js`: the writer adds its own X and Instagram text, Facebook and X get a second picture style (`lib/looks.js`), Instagram and Facebook get the tall film.

- X never has a link in the post. It goes in a reply (a Buffer thread). If Buffer refuses the thread, the post goes out without the reply and the log says so.
- On the LinkedIn profile, several pages go up as a PDF document; if LinkedIn refuses it, as pictures.
- `/api/preview?key=SETUP_KEY&slot=2&file=1&net=instagram` shows one network's file.

