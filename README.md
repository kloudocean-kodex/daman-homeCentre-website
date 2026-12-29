# The Daman Home Centre

Staging website for The Daman Home Centre, a bathware, tapware, kitchen and laundry hardware showroom in Epping VIC 3076.

This repository is a local staging build for private review. It is not a production launch. Do not deploy, change DNS, or treat the preview as live.

## Rebuild from a clean checkout

```bash
npm install
npm run build
npm run check
npm run serve
```

Then open `http://127.0.0.1:4173`.

The build writes the public site to `dist/`. Source templates, content and original catalogue assets stay outside that folder.

## Preview notes

- Every page is `noindex, nofollow`.
- The fixture schedule is stored only in the visitor’s browser.
- The catalogue is available on request by phone. The PDF is not published.
- Showroom visits are by appointment. Call 0433 300 390.

## Rollback

Return to the previous commit on this branch, or to `main` if this work has not been merged:

```bash
git checkout main
```

To restore an earlier staging build after later commits:

```bash
git log --oneline
git checkout <commit>
npm install
npm run build
```
