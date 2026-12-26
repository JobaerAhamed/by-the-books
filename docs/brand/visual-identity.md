# Visual identity

A quiet page in graphite on cool neutrals, with solid cards and panels on it, and one type scale. Nothing is seen through.

[tokens.css](tokens.css) holds the colours, shadows, corners and font families the site uses. Each property begins with `--btb-`, with a light block and a dark block. A test fails when a token is used and not defined, or defined and not used.

## Colour

The Graphite accent on the Cool neutrals. The accent is slate, a blue-grey, and it is the only one. Text is ink, near black or near white, and everything else is a cool surface. Only code has other hues, and they are muted.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| field | `#EDF3FA` | `#191F27` | The page |
| pl1 | `#E1E7EF` | `#212932` | Bands and the file tree |
| raised, raised-hover | `#F8FAFD`, `#FFFFFF` | `#2D3742`, `#3A4653` | Cards, panels and quiet buttons |
| overlay | `#F8FAFD` | `#26303A` | The search panel |
| input-bg | `#FAFCFE` | `#222A34` | Fields to type in |
| thumb | `#FFFFFF` | `#4C5968` | The chosen view in the file viewer |
| tx | `#14181C` | `#F1F8FF` | Headings and body |
| tx2 | `#525A65` | `#B4BDC8` | Notes and labels |
| accent, on-accent | `#465160`, white | `#B7C2D0`, `#14181C` | What is filled or marked, and the text on it |
| accent-hover | `#3F4650` | `#CAD3DE` | The main button under the pointer |
| accent-tint | `#CFD9E5` | `#3F4C5B` | Behind the current or chosen item |
| accent-line | `#465160` at 0.72 | `#B7C2D0` at 0.6 | The line under a link, and the edge of the current reference |
| focus | `#465160` | `#B7C2D0` | The focus ring, and the ring round the chosen search result |
| line, ctl-line | slate at 0.2, 0.72 | slate at 0.15, 0.55 | Rules, and the edges of controls and empty squares |
| fill, fill2 | slate at 0.075, 0.14 | slate at 0.07, 0.13 | Wells and rows under the pointer |
| hair, lip | slate at 0.22, white at 0.7 | slate at 0.15, 0.08 | The edge of a surface, and the light on its top edge |
| scrim | `#3F4650` at 0.26 | `#080B0F` at 0.45 | Over the page while the search panel is open |
| code-key | `#644F8E` | `#C6B9EC` | In code: keywords, flags, and headings in a raw file |
| code-text | `#296953` | `#99D0B7` | In code: text in quotes and link targets |
| code-name | `#335B98` | `#AAC4EC` | In code: functions, types, programs and keys |
| code-number | `#765428` | `#E1B992` | In code: numbers and constants |

### The accent

The seed of Graphite is `#3F4650`. At a small size it looks black, so in light the accent is one step lighter and the seed is its hover. In dark it is the same slate turned light.

| Form | Used for |
| --- | --- |
| Solid | The main button and the button to copy, the ticks, the square of this skill in a chain, the rule beside the section being read, and the mark in the top bar |
| Tint | The current page in the top bar and the sidebar, the open file, the current reference, this skill in a chain, the chosen search result and the numbers of steps |
| Line | The line under a link. It turns solid under the pointer |

Text is never in the accent, and a quiet button such as Install stays a raised surface. When everything filled is in ink, the site reads as black and white.

## Type

Hanken Grotesk for text and JetBrains Mono for code, both served by the site under the SIL Open Font License. Reading text is 16/24 and nothing a reader reads as a sentence is below 15 px. Titles are weight 600 or 700, and the largest have slight negative tracking. Labels are 13 px, and the ones above a heading or a fact are uppercase. The sizes and what each is for are.

## Material and shape

Depth comes from three things: a lighter fill, a hairline with a little light on its top edge, and a soft shadow. There are three shadows. `sh1` is for a card, `sh2` for a panel and `sh3` for what lies over the page.

Every surface is solid, and nothing blurs what is behind it. There is no sheen and no second outline. Nothing rises under the pointer: a row, a button or a card that leads somewhere changes its fill. Where the reader asks for more contrast, every surface takes a `ctl-line` edge.

Corners are 8 px for a control, 12 px for a card and 16 px for a panel. Planes are square. Nothing is a capsule.

## Contrast

Each ratio is the lowest found for that pair on the surfaces it is used on. Values use WCAG relative luminance. `pnpm test` recomputes this table from the tokens. Text clears 4.5:1. The accent as a mark, `accent-line`, the focus ring and `ctl-line` need 3:1.

| Colour | Surface | Light | Dark |
| --- | --- | --- | --- |
| tx | Field | 15.97:1 | 15.48:1 |
| tx2 | Field | 6.25:1 | 8.73:1 |
| tx | Plane | 14.34:1 | 13.73:1 |
| tx2 | Plane | 5.61:1 | 7.74:1 |
| tx | Raised | 17.06:1 | 11.29:1 |
| tx2 | Raised | 6.67:1 | 6.36:1 |
| tx | Input | 17.35:1 | 13.54:1 |
| tx2 | Input | 6.79:1 | 7.63:1 |
| tx | Fill | 12.98:1 | 9.63:1 |
| tx2 | Fill | 5.08:1 | 5.43:1 |
| tx | Hovered | 13.12:1 | 11.47:1 |
| tx2 | Hovered | 5.13:1 | 6.47:1 |
| tx | Accent tint | 12.50:1 | 8.18:1 |
| tx2 | Accent tint | 4.89:1 | 4.61:1 |
| tx | Search | 17.06:1 | 12.52:1 |
| tx2 | Search | 6.67:1 | 7.06:1 |
| tx | Raised, hovered | 17.84:1 | 8.99:1 |
| tx | View switch | 13.95:1 | 8.37:1 |
| tx | Chosen view | 17.84:1 | 6.68:1 |
| on-accent | Main button | 8.06:1 | 9.89:1 |
| tx | Code | 15.34:1 | 9.63:1 |
| tx2 | Code | 6.00:1 | 5.43:1 |
| code-key | Code | 5.92:1 | 5.67:1 |
| code-text | Code | 5.58:1 | 5.92:1 |
| code-name | Code | 5.84:1 | 5.80:1 |
| code-number | Code | 5.89:1 | 5.67:1 |
| accent | Field | 7.21:1 | 9.19:1 |
| accent | Plane | 6.48:1 | 8.15:1 |
| accent | Raised | 7.71:1 | 6.70:1 |
| accent | Accent tint | 5.64:1 | 4.86:1 |
| focus | Field | 7.21:1 | 9.19:1 |
| focus | Plane | 6.48:1 | 8.15:1 |
| focus | Raised | 7.71:1 | 6.70:1 |
| focus | Input | 7.83:1 | 8.03:1 |
| focus | Search | 7.71:1 | 7.43:1 |
| focus | Accent tint | 5.64:1 | 4.86:1 |
| accent-line | Field | 3.67:1 | 4.19:1 |
| accent-line | Plane | 3.45:1 | 3.92:1 |
| accent-line | Raised | 3.80:1 | 3.47:1 |
| ctl-line | Field | 3.67:1 | 4.05:1 |
| ctl-line | Plane | 3.45:1 | 3.81:1 |
| ctl-line | Raised | 3.80:1 | 3.41:1 |
| ctl-line | Input | 3.84:1 | 3.78:1 |

## Mark and lockup

The Pane: a square plane, a rounded pane and the part where they meet. All three are solid. The pane is `accent`, and the other two are 32% and 68% of it mixed with `field`.

| Part | On light | On dark |
| --- | --- | --- |
| Plane | `#B8BFC9` | `#4C535D` |
| Pane | `#465160` | `#B7C2D0` |
| Where they meet | `#7B8591` | `#848E9A` |

The top bar of the site draws the mark from the tokens, and the files hold the same colours. When the accent or the field changes, change the files too and take the PNG files again. The name beside the mark is ink. The favicon has a plane and an overlap of its own, listed below.

- Use the full mark at 24 px or larger. Below that use the favicon, a redrawn small size. Its plane is `#8A94A1` on light and `#76818F` on dark, because the pale square fades at 16 px, and the overlap is `#D3DAE3` and `#40454E` so that both shapes stay apart.
- Leave a quarter of the mark's height clear on every side.
- Use the lockup at least 160 px wide, on the background its suffix names.
- Do not add a tile, round the plane's corners, tint it or animate it. The app icon is the one exception: a phone needs a solid tile.

## Card layout

Align the mark, headline and supporting line to one left edge. On wide cards, leave 72 px at the left. Set the headline in Hanken Grotesk Bold with tight spacing. Keep a whole phrase on each line.

Place the mark large to the right of the text on wide cards and below the headline on a square one. Keep the type on the plain field so it stays legible when the preview shrinks.

## Artwork files

Choose the suffix for the background behind the artwork. Marks and lockups are transparent. Banners and cards include their own field.

| File | Use |
| --- | --- |
| [mark-light.svg](assets/mark-light.svg) | Compact navigation on a light background, 24 px or larger |
| [mark-dark.svg](assets/mark-dark.svg) | Compact navigation on a dark background, 24 px or larger |
| [lockup-light.svg](assets/lockup-light.svg) | Full name in a light site header or document |
| [lockup-dark.svg](assets/lockup-dark.svg) | Full name in a dark site header or document |
| [readme-banner-light.svg](assets/readme-banner-light.svg) | Light README header and default fallback, 1200 × 320 |
| [readme-banner-dark.svg](assets/readme-banner-dark.svg) | Dark README header selected by colour preference, 1200 × 320 |
| [favicon.svg](assets/favicon.svg) | Browser tabs and any use at 16 to 20 px: the mark redrawn with a darker square plane so it holds on light |
| [app-icon.svg](assets/app-icon.svg) | The source of the app icons: the mark on a `field` tile |
| [apple-touch-icon.png](assets/apple-touch-icon.png), [icon-192.png](assets/icon-192.png), [icon-512.png](assets/icon-512.png) | The site on a phone's home screen, 180, 192 and 512 px square |
| [github-social-preview.svg](assets/github-social-preview.svg) | The source of the repository preview |
| [github-social-preview.png](assets/github-social-preview.png) | Repository preview, 1280 × 640, uploaded by the owner |
| [social-card.svg](assets/social-card.svg) | The source of the social card, 1200 × 630. It takes the site's own font files |
| [social-card.png](assets/social-card.png) | Open Graph image for the site and landscape posts, 1200 × 630, rendered from the source |

Use “By the Books” as alternative text for a standalone mark or lockup. Include the motto for a banner. For cards, include the name and the words on the card. Use empty alternative text when adjacent text already conveys the same information.

## Diagrams

Read left to right, or top to bottom on narrow pages. Use an 8 px grid, 14 px corners and 2 px `tx2` connectors with clear arrowheads. Label arrows with verbs. Include a text equivalent in reading order.
