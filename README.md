# MemeLoop

A Persian, RTL, anonymous meme chain prototype. The web app is hosted at https://memeloop-fight.vercel.app.

## Run locally

Use Node 22 or 24. Run `npm ci`, then `npm start`, and open http://127.0.0.1:4173. Run `npm test` for the game rules.
The development server shares data across tabs in memory until it restarts. Use a separate browser profile to test a second player.

## How it works

- The newest meme in the entire game is the only writable node. The timeline is chronological. The zoomable map follows parent edges. Gray dashed edges show older side paths. A green edge starts a fresh branch. The global tip moves to the accepted reply in both modes.
- Players unlock posting after reacting to five distinct prior memes by other players. Changing a vote replaces it. The current tip itself does not count until superseded. Reactions are not spent on posting.
- A picture is required. Pick a bundled template or a local image. The browser re-encodes uploads to WebP. Image text is separate from the optional caption of up to 140 Unicode code points.
- Each category ranks positive counts in descending order. Older posts break ties. Points per creator are the sum of (11 minus rank) times 3 for funny, 6 for hated, 9 for cringe, for each appearance in a top ten.
- The first 18 posts, 14 authors and initial reaction totals are fixtures. Additional votes and posts use the shared API. A random key in local storage represents a browser profile. Never log that key or include it in links.
- Three distinct reports hide an item in the UI, while retaining its position in the chain. This is a demonstration of reporting, not a complete moderation system.

## Deploy

Use the root directory as a Vercel project with no framework. Attach a private Vercel Blob store with the standard BLOB_READ_WRITE_TOKEN environment variable. Keep LOCAL_DEMO unset. Deploy to production. Never place credentials in this repository. Preview environments should use separate storage when testing writes.

The production API uses private Blob storage. State is a single JSON object updated with conditional writes. Image bytes are separate. Shared content is accessible to viewers of the site. Clients refresh every 30 seconds while active. If the first request fails, the app identifies local mode in the footer. Local changes do not sync to the shared game.

## Scope

For a small prototype only. Before broader distribution add durable user and rate controls, image revalidation, moderation and removal workflows, abuse monitoring, retention limits and paginated storage. Browser keys can be reset. A hidden upload is not erased from storage. The prototype does not guarantee identity uniqueness or prevent vote manipulation.

## Assets

Nine original generated meme templates. Self-hosted Vazirmatn and Outfit font subsets are distributed with their respective OFL licenses under public/.

