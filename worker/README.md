# Tapdrop file storage (Cloudflare R2 + Worker)

Files live in a Cloudflare R2 bucket. This Worker sits in front of it, so no
R2 keys ever reach the browser. Firestore keeps only link metadata (title,
password flag, expiry, view count).

Free plan (Dec 2026): R2 gives 10 GB storage, 1M uploads and 10M reads a month,
and **no egress fees**. Workers free gives 100k requests a day and a 100 MB
request body cap, which is why one file can be at most 100 MB.

## One-time setup (about 10 minutes)

1. Make a free Cloudflare account at https://dash.cloudflare.com/sign-up.
2. In the dashboard open **R2 Object Storage** and turn it on (free plan; Cloudflare
   may ask for a card for verification, the free tier is not charged).
3. On your computer:

   ```bash
   cd worker
   npm install
   npx wrangler login                     # opens the browser
   npx wrangler r2 bucket create tapdrop-files
   npx wrangler deploy
   ```

   The deploy prints a URL like `https://tapdrop-files.<you>.workers.dev`.
4. In Vercel → project **tapdrop** → Settings → Environment Variables add
   `VITE_FILES_URL = https://tapdrop-files.<you>.workers.dev` and redeploy.
5. If the site moves to a new domain, add it to `ALLOWED_ORIGINS` in
   `wrangler.toml` and run `npx wrangler deploy` again.

Until `VITE_FILES_URL` is set, the site keeps saving files in Firestore as before.
Old links made before the switch keep working from Firestore.

## Check it

`curl https://tapdrop-files.<you>.workers.dev/health` → `{"ok":true,...}`

## File requests ("send me a file" links)

The same worker also takes files for `/request/{id}` links (routes under `/r/`).
Files are stored at `_req/{id}/{random key}`. Anyone with the link can send a file
while the request is open; only the owner can download or delete. After pulling
this change, run `npx wrangler deploy` once so the live worker knows the new routes.
