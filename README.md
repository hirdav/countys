# Countys

A reading diary. Put a book, an article, or anything else with pages on the desk, and
write down where you stopped each time you read. The app keeps the count, and a small
beaver keeps you company while the diary fills up.

Built with React Native and Expo (SDK 58). One codebase: an Android app, a web app at
<https://countys.edantraeducation.com>, and iOS when it is wanted.

## What it does

- **Shelf** – everything you are reading, each with its own cover colour, ribbon and page counter.
- **Page counter** – tap `+` / `−`, hold to run, use the quick chips (`+1 +5 +10 +25`, *the end*), or type the page.
- **Diary entry** – every sitting can carry a note: a thought, a highlight, a line worth keeping.
- **Book page** – where the bookmark is, how far there is to go, your usual pace, and that book's entries.
- **Diary** – every entry for every reading, newest first.
- **Pages** – long lists come a page at a time: the diary in runs of whole days, a book's
  entries ten to a page, each shelf six books to a page.
- **Tally** – every page counted towards the next milestone, streaks, the last seven days, and the month's reading days.

Everything is stored on the device (in the browser, for the web version). There is no
account, and the app sends nothing anywhere, so a diary kept on a phone and one kept in a
browser are two separate diaries.

## How it looks

Dark, with one colour: a black page (`#0C0C0C`), safety orange (`#F4601C`) that glows against
it, and white. Cards are soft and round, controls are pills, and the navigation is a white
capsule floating at the bottom. Headlines are set in Inter Tight, everything else in Outfit.

The mascot is a beaver. Its six poses (`assets/mascot/`: hello, reading, cheer, peek, sleep,
write) are flat images painted to look like 3D renders, generated with ElevenLabs image
generation from one base picture so the character stays the same in each. The app icon and
splash screen are composed from those pictures by `scripts/generate-assets.mjs`.

## The web version

The same screens, arranged for the window they are in rather than shown as a phone in the
middle of the page:

| Window | Navigation | Layout |
| --- | --- | --- |
| under 760 px | white capsule at the bottom | one column, as on a phone |
| 760 – 1179 px | a rail of icons down the left | wider cards; charts side by side |
| 1180 px and up | a full sidebar with the beaver's note | a main column with a second one beside it |

On a wide window the shelf puts the books in a grid with today's figures and the week's chart
next to them, the diary gets the month beside its entries, a book shows its bookmark on the
left and its history on the right, and the forms show a live preview beside the fields.
Every screen has its own address (`/diary`, `/reading/<id>`, …), the browser's Back button
retraces them, the tab is titled after the screen, `Esc` closes a form, and buttons and cards
respond to the pointer. The page of a list is part of the address too (`/diary?page=3`,
`/?desk=2&shelf=3`), so it survives a reload and can be bookmarked.

Build it with:

```sh
npm run build:web    # static site in dist/
```

`dist/` is a plain static site that any web host can serve. The files in `public/` are copied
into it as they are: the page shell (`index.html`), the web manifest and icons, and an
`.htaccess` that answers every address that is not a real file with `index.html` (the app
then shows the right screen) and lets browsers keep the fingerprinted bundles for good.

The live site is on Hostinger. To publish a new build, zip the **contents** of `dist/`
(including `.htaccess`), upload the archive to the site's `public_html` and deploy it as a
static site archive, or use the Hostinger CLI:

```sh
hostinger up dist --domain countys.edantraeducation.com --yes
```

Every CI run also builds the site and keeps it as the **`countys-web`** artifact.

## Get the APK

The APK is built by GitHub Actions (`.github/workflows/build-apk.yml`). No Expo account is needed.

1. Open the repository's **Actions** tab and pick the latest **Build Android APK** run.
2. Download the **`countys-apk`** artifact at the bottom of the run and unzip it.
3. Copy the `.apk` to your phone and open it. Android will ask you to allow installs from that source.

A run starts on every push to `main` or a `claude/**` branch, on pull requests, and on demand
(**Run workflow**). Pushing a tag such as `v1.0.0` also attaches the APK to a GitHub Release.

The APK contains `arm64-v8a` and `armeabi-v7a`, which covers phones but not x86 emulators.

### Signing

Without configuration the release APK is signed with the debug key. That installs fine, but
Android only updates an app in place when the signature matches, and the Play Store needs
your own key. To sign with your key, add these repository secrets:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 my-release.keystore` |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | key alias |
| `ANDROID_KEY_PASSWORD` | key password |

`plugins/with-release-signing.js` wires them into the generated Gradle project.

## Develop

```sh
npm install
npm start            # Expo dev server; press a for Android, w for web
npm run typecheck
npm run lint
npm test
```

To build an APK on your own machine (needs JDK 17 and the Android SDK):

```sh
npm run build:apk    # prebuild + gradlew assembleRelease
```

`android/` and `ios/` are generated by `expo prebuild` and are not committed. Native settings
live in `app.json` and in config plugins.

## How the code is laid out

```
src/
  domain/      Plain TypeScript: types, date maths, library rules, statistics, paging. No React.
               Unit tested.
  store/       One persisted zustand store (AsyncStorage) wrapping the domain functions.
  theme/       Colours, gradients, typefaces, spacing.
  lib/         Small hooks and helpers (haptics, hold-to-repeat, layout for the window size,
               which page of a list is open).
  components/  The building blocks: cards, pills, buttons, the mascot, the page counter, charts,
               the pager, the bottom tab bar and the side navigation.
  app/         Screens, as expo-router routes.
public/        Web only: the page shell, manifest, icons and hosting rules, copied into the site.
plugins/       Expo config plugins.
scripts/       Generates the icon, splash and web images from the mascot.
assets/        The mascot poses, and the generated icon and splash images.
```

How a screen is arranged is decided in one place, `src/lib/useLayout.ts`, from the size of
the window. Screens ask it whether there is room for a second column and lay themselves out
accordingly, so a tablet, a foldable and a browser window all get the layout that fits. A
window with little height (a phone on its side) gets the rail instead of the bottom bar, and
its headlines scroll away with the page instead of staying put.

### Safe areas

Nothing a screen draws goes under the status bar, a notch, the rounded corners or the system
navigation bar. That is kept in one place: every screen is wrapped in `Screen`
(`src/components/Backdrop.tsx`), which pads all four sides by the device's safe-area insets,
so only the page colour and the glows behind it reach the edges of the glass. Two things
stand on an edge themselves and clear it for the screen: the bottom tab bar (screens of a tab
pass `aboveTabBar`) and the side navigation on the left. Each screen scrolls inside `Page`,
which clips at its own edges, so a list ends at the tab bar instead of sliding under it. The
confirm slip and the "entry saved" flood fill the screen but keep their words inside the same
insets. New screens get all of this by using `Screen` and `Page`.

### Pagination

The rules for cutting a list into pages are plain functions in `src/domain/paging.ts` (how
many pages, which items are on one, which page numbers to offer, and how to fill a page with
whole days without splitting one). `usePager` (`src/lib/usePager.ts`) keeps the open page in
the screen's address, lands on the nearest page when the one asked for does not exist, and
turns back to page 1 when a new entry is written. `Pager` (`src/components/Pager.tsx`) draws
the arrows and page numbers, shows as many numbers as its width allows, and brings the top of
the list back into view when the page is turned. Because the cutting is separate from the
screen, a list fetched from a server a page at a time can follow the same rules.

The rules of the app (what counts as a session, when a reading is finished, how a streak is
counted) are in `src/domain` and know nothing about the UI or storage. Swapping local storage
for a synced backend later means changing `src/store` only.

## iOS

Nothing in the app is Android-specific. `app.json` already has an iOS bundle identifier, and
`npx expo prebuild --platform ios` generates the Xcode project. Building and shipping needs a
Mac or EAS Build and an Apple developer account.
