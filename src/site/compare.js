// Comparison tables. Only list what the source pages say, and re-check them
// before changing CHECKED. true = yes, false = no, text = shown as written.
import { RIVALS } from './programmatic/rivals.js';

export const CHECKED = 'December 2026';

const OURS = {
  life: ['How long a free link lasts', 'Until you delete it'],
  size: ['Largest file on the free plan', '100 MB'],
  expiry: ['Choose when a free link expires', true]
};
const row = (key, theirs) => [...OURS[key], theirs];

export const COMPARE = {
  ...Object.fromEntries(RIVALS.map((p) => [p.path, p.compare])),
  '/wetransfer-alternative': {
    rows: [
      row('life', '3 days'),
      ['Sends on the free plan', 'Unlimited within 1 GB of storage', '10 transfers or 3 GB every 30 days'],
      row('size', '3 GB'),
      row('expiry', 'Paid plans')
    ],
    pickThem: 'one file is over 100 MB, or you only need a quick one-off send. WeTransfer Free takes up to 3 GB.',
    pickUs: 'the file may change, or the person may open it weeks later. The link stays up and can take a new file.',
    sources: [['WeTransfer plan limits', 'https://wetransfer.com/help-center/subscriptions/plan-limits'], ['WeTransfer transfer availability', 'https://wetransfer.com/help-center/how-to/transfer-availability']]
  },
  '/google-drive-alternative': {
    rows: [
      ['Opens without signing in', 'Always', 'Only if set to "Anyone with the link"'],
      ['Expiry date', 'Any plan, on the link itself', 'Eligible work or school accounts only'],
      ['Password on a link', true, 'Not listed in Drive sharing help'],
      ['Free storage', '1 GB', '15 GB, shared with Gmail and Photos']
    ],
    pickThem: 'several people need to edit the same document, or you want to store and organise a lot of files.',
    pickUs: 'you are sending a finished file to someone outside your team and do not want access requests.',
    sources: [['Share files from Google Drive', 'https://support.google.com/drive/answer/2494822']]
  },
  '/dropbox-alternative': {
    rows: [
      ['Password on a shared link', 'Every plan', 'Professional and business plans'],
      ['Expiry date on a shared link', 'Every plan', 'Professional and business plans'],
      ['Dropbox Transfer on the free plan', 'Not needed', 'Up to 2 GB, expires after 7 days'],
      ['Syncs a folder across your devices', false, true]
    ],
    pickThem: 'you want folders that stay in sync on all your devices, or you send files larger than 100 MB.',
    pickUs: 'you just need to send a file, with a password or an expiry date, without paying for it.',
    sources: [['Dropbox shared link permissions', 'https://help.dropbox.com/share/link-expiration'], ['Dropbox Transfer', 'https://help.dropbox.com/share/dropbox-transfer']]
  },
  '/linkinseconds-alternative': {
    rows: [
      ['Free storage', '1 GB', '5 MB'],
      ['One-time lifetime plan', '$49', 'Not listed'],
      ['Largest file on a paid plan', '100 MB', '5 GB to 50 GB, by plan'],
      ['Password on the free plan', true, true]
    ],
    pickThem: 'you need to send files larger than 100 MB and are happy with a subscription.',
    pickUs: 'you want more free storage, a one-time price, or to sell files over UPI.',
    sources: [['LinkInSeconds plans on Toolradar', 'https://toolradar.com/tools/link-in-seconds/pricing']]
  },
  '/docsend-alternative': {
    rows: [
      ['Price for one person', '$0, or $4 a month for 10 GB', 'From $10 a month, billed monthly'],
      ['Free plan', true, 'Free trial'],
      ['Update the file behind the same link', true, true],
      ['Open tracking', 'Open count and time of the last open', 'Detailed document analytics']
    ],
    pickThem: 'you need to know who opened the document, need detailed analytics, or run a data room.',
    pickUs: 'an open count, a password and an expiry date are enough and you do not want a monthly bill.',
    sources: [['DocSend pricing', 'https://www.docsend.com/pricing/'], ['Update content in DocSend', 'https://help.dropbox.com/view-edit/dropbox-docsend-update-existing-content']]
  }
};
