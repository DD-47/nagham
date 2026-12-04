# Nagham — music from YouTube (home-screen app for iPhone)

A futuristic music player that plays YouTube through YouTube's **official player**.
It is a separate app (not part of Business Manager). It only needs these files on a free
website. GitHub Pages is free and always on.

## 1. Put it online with GitHub Pages (about 10 minutes, once)

1. Go to **github.com** and create a free account (or sign in).
2. Top right **+** → **New repository**. Name: `nagham`. Choose **Public**. Click **Create repository**.
3. On the new page, click **uploading an existing file**. Drag **all the files from this folder**
   into it, including `.nojekyll`, `index.html`, `app.js`, `app.css`, `sw.js`,
   `manifest.webmanifest`, and the `.png` icons. Then click **Commit changes**.
   - On a Mac, press Cmd+Shift+. to see `.nojekyll`. On Windows, choose View → Hidden items.
   - If it still doesn't show, skip it: the app works without it.
4. Go to **Settings** → **Pages**. Under **Branch**, choose `main` and `/ (root)`, then click
   **Save**.
5. Wait 1–2 minutes. Your app's address is shown at the top of that page. It looks like
   `https://YOUR-NAME.github.io/nagham/`.

## 2. Add it to the iPhone

1. Open that address in **Safari** on the iPhone.
2. Tap **Share** (□↑) → **Add to Home Screen** → **Add**.
3. Open **Nagham** from its icon.

## 3. The free YouTube key (about 5 minutes, for search and trending)

You can already play any YouTube link you paste in Search without a key. The key adds search and
trending.

1. Open **console.cloud.google.com** and sign in with your Google account. Accept the terms if
   asked.
2. Open the project list at the top → **New project** → name it `Nagham` → **Create**. Make sure
   it is selected.
3. Menu ☰ → **APIs & Services** → **Library** → search **YouTube Data API v3** → **Enable**.
4. **APIs & Services** → **Credentials** → **+ Create credentials** → **API key**. Copy the key.
5. Protect it:
   - Open the key. Under **Application restrictions**, choose **Websites** and add
     `https://YOUR-NAME.github.io/*` (the site only, not the folder).
   - Under **API restrictions**, choose **Restrict key**, tick **YouTube Data API v3**, then click
     **Save**.
6. In Nagham: ⚙ (top right) → paste the key → **Save and test**. Changes can take a few minutes.

The free key allows about **100 searches a day**. It resets at midnight California time. Trending,
playlists and links cost almost nothing.

## Good to know

- **YouTube's rules apply:**
  - The video stays on screen while it plays.
  - Nothing is drawn over it.
  - YouTube may show its own ads.
  - Music stops when the iPhone locks or you switch apps. Only YouTube Premium in the YouTube app
    can play in the background.
- **The first song** may need one tap on the video, because iPhone asks for that once.
- **Some videos** can't play outside YouTube because their owner blocked it. Nagham skips them and
  says why.
- **Your key, likes, playlists and history** stay on your iPhone only.
- This app uses YouTube API Services. See the
  [YouTube Terms of Service](https://www.youtube.com/t/terms) and the
  [Google Privacy Policy](https://policies.google.com/privacy).
