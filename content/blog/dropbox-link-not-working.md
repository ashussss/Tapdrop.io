---
title: "Dropbox Link Not Working? 6 Reasons and How to Fix Each One"
h1: "Dropbox link not working? Here's what's going on"
description: "A Dropbox shared link that won't open, says the file was deleted, or is \"temporarily disabled\". Six common causes and the fix for each, for senders and recipients."
date: 2027-01-03
category: Link problems
keyword: dropbox link not working
coverStyle: error
coverBig: "Link not working"
coverNote: "Six reasons a Dropbox link breaks"
---

Dropbox links usually just work. When they don't, the error message is often vague. Here are the six most common reasons a Dropbox link stops working, and what fixes each one.

## 1. The file was moved, renamed or deleted

A shared link points to one file in one place. If the owner moves the file to a different folder, deletes it, or sometimes even reorganizes a shared folder, the link can break.

**Fix (owner):** find the file, create a new shared link, and send it again.
**Fix (recipient):** ask the sender to check the file is still where it was.

## 2. The link has been disabled for too much traffic

Dropbox limits how much bandwidth shared links can use per day, and the limits are lower on free plans. If a file gets downloaded a lot, for example shared in a big group, Dropbox can temporarily suspend the owner's links. You'll see a message saying links have been "temporarily disabled" or that the link is "banned" for too much traffic.

**Fix (recipient):** try again later.
**Fix (owner):** wait for the suspension to lift, upgrade, or host popular files on a service meant for sharing with lots of people. (Google Drive has a similar problem, which we cover in [download quota exceeded](/blog/google-drive-download-quota-exceeded).)

## 3. The link expired or had a password

Paid Dropbox plans let owners set link expiry and passwords. If the link expired, it's gone. If it has a password, the owner needs to tell you what it is.

**Fix:** ask the owner for a fresh link or the password.

## 4. The owner changed who can access it

Shared link settings can be changed to "only people invited" or team-only. Business accounts often restrict sharing outside the company.

**Fix (owner):** open the link settings and set it to "anyone with the link" if that's allowed by your admin.

## 5. Your network or browser is blocking it

Some company networks, school Wi-Fi and countries block Dropbox. Browser extensions (especially aggressive ad blockers) can also break the preview page.

**Fix:** try a different browser, an incognito window, or mobile data instead of Wi-Fi.

## 6. The preview fails but the file is fine

Dropbox previews some file types, not all. Large videos and unusual formats sometimes show an error in the preview even though the file downloads fine.

**Fix:** look for the **Download** button rather than waiting for the preview. Tip: changing `dl=0` to `dl=1` at the end of a Dropbox link usually forces a direct download.

## Quick checklist for senders

Before you send a Dropbox link to a client:

- [ ] Opened it in an incognito window to check it works without your login
- [ ] Sharing set to anyone with the link (if that's what you want)
- [ ] Not going to move or rename the file next week

## When to use something else

Dropbox is great for syncing and storing your own files. For sending files to people outside your team, especially lots of people or clients who need it to just open, a file-to-link tool is simpler. With [Tapdrop](/dropbox-alternative), the link opens in the browser without a login wall, you can set a password and expiry on the free plan, and you can see when it's been opened.

![Tapdrop dashboard showing link opens](/blog/img/open-tracking.webp "Know when the client actually opened the file.")

You can also replace the file behind the link, so if you send a revised version, the link the client already has shows the new one.

## Quick answers

**Why does my Dropbox link say it's been disabled?**
Usually because the link used too much bandwidth. Dropbox suspends heavily-used links on free plans for a while.

**How do I make a Dropbox link download directly?**
Change `dl=0` to `dl=1` at the end of the link.

**Is there a Dropbox alternative for sharing files with clients?**
Yes. See our [Dropbox alternative](/dropbox-alternative) comparison.
