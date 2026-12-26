# Brand

For anyone writing words or drawing pictures for By the Books. It holds the name, the voice, the look and the files.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme-banner-dark.svg">
  <img src="assets/readme-banner-light.svg" alt="By the Books. Good engineering, written down for agents.">
</picture>

| Page | What it settles |
| --- | --- |
| [Voice and naming](voice.md) | How the project talks, the name and how skill ids are written |
| [Visual identity](visual-identity.md) | Colour, type, surfaces, contrast, the mark and diagrams |
| [Design tokens](tokens.css) | Colour, shadows, corners and font families of both themes, as CSS custom properties |
| [Artwork files](visual-identity.md#artwork-files) | The mark, lockups, banners, favicon and social card, with when to use each |

## The idea in one line

Good engineering, written down for agents.

## Three words

- **Plain.** Nothing we say needs a glossary.
- **Exact.** A guarantee states its preconditions and a claim states its evidence.
- **Calm.** No hype, no alarm unless action is needed.

## The social card

[social-card.png](assets/social-card.png) is a picture of [social-card.svg](assets/social-card.svg), taken by a headless browser at 1200 × 630. The build only copies it, so take it again after a change to the source, from the root of a clone:

```sh
google-chrome --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=2000 --screenshot="$PWD/docs/brand/assets/social-card.png" "file://$PWD/docs/brand/assets/social-card.svg"
```

## The app icons

[app-icon.svg](assets/app-icon.svg) is the mark on a solid tile with space around it, because a phone shows a transparent icon on black. The three PNG files are pictures of it, taken in the same way:

```sh
for icon in apple-touch-icon:180 icon-192:192 icon-512:512; do
  google-chrome --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size="${icon#*:},${icon#*:}" --virtual-time-budget=2000 --screenshot="$PWD/docs/brand/assets/${icon%:*}.png" "file://$PWD/docs/brand/assets/app-icon.svg"
done
```

## The repository preview

[github-social-preview.png](assets/github-social-preview.png) is what a link to the repository shows. It is a picture of [github-social-preview.svg](assets/github-social-preview.svg) at 1280 × 640, with everything at least 60 px from the edge:

```sh
google-chrome --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1280,640 --virtual-time-budget=2000 --screenshot="$PWD/docs/brand/assets/github-social-preview.png" "file://$PWD/docs/brand/assets/github-social-preview.svg"
```

No file in the repository sets it. The owner uploads it: repository Settings, General, Social preview, Edit, Upload an image. Do it again after a change to the picture.

## Repository listing

This is the text for About on the repository page.

| Field | Text |
| --- | --- |
| Description | Skills that give your coding agent written advice on engineering decisions, such as what to test or whether a retry is safe. They cover engineering in general, and there are separate ones for React, Go, TypeScript, SQL and Kubernetes. They are plain Markdown and the collection is experimental. |
| Website | `https://jobaerahamed.github.io/by-the-books/` |
| Topics | `agent-skills`, `coding-agents`, `ai-agents`, `software-engineering`, `best-practices`, `api-design`, `testing`, `react`, `golang`, `typescript`, `sql`, `kubernetes` |

## Known gaps

- The lockup and banner text is outlined, so changing the words means redrawing them.
