# PsyGames Lab website

[Visit the site](https://psygames-lab.github.io/) · [Project overview](https://github.com/psygames-lab)

This static site runs directly on GitHub Pages. The English and Simplified Chinese views share the same page. A visitor's theme and language preferences stay in the browser.

## Run locally

From the repository root, run the following command and open [localhost](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

No build step or account is required. The demo uses a secure browser context, available on localhost and HTTPS.

## Check the jumping demo

1. Click **Try the web demo**, press Space, then tap the scene. Wait for each landing.
2. Choose **Finish & save**. Download both files into one folder.
3. Run [PsySpec](https://github.com/psygames-lab/psyspec#check-a-session) on that folder. Expect three `jump` events, three local mock markers with code 17, and one `coin` and `land` per jump. Focus changes can create additional rows.
4. Check **New session**, the language and theme controls, the mobile menu and all three quick start tabs.

The initial timeline is an illustration. The first jump starts a local PsyWeb session. Each marker references its source event. The waveform is synthetic. The site does not connect to equipment or upload session data. Reloading the page clears in-memory data.

## Maintain and publish

GitHub Pages serves the root of `main` at the default organization URL. Check the Pages deployment after pushing. The source files are `index.html` (including the SVG game scene), `style.css` and `site.js`.

- [PsyWeb](https://github.com/psygames-lab/psyweb/tree/a59e3406749a62cda1dd9ee69ce6d2a49502b2e5/src) is bundled unchanged in `vendor/psyweb`. Update both modules together and repeat the session check.
- The avatar and [module logos](https://github.com/psygames-lab/.github/tree/main/profile/assets/marks) belong to PsyGames Lab. Game previews come from [Relic Run](https://github.com/psygames-lab/temple-run) and [Arena Survivor](https://github.com/psygames-lab/arena-survivor).
- Nunito is served locally under the [SIL Open Font License](assets/fonts/OFL.txt).
