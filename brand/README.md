# Brand assets

Pictures for places that ask for a logo or cover photo: Google Business Profile, Apple Business Connect, directories. They are not part of the website, and the build does not use them.

| File                        | Use                                                                                                                        |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `logo-mark.svg`             | The logo mark alone, as a vector. Same as `public/favicon.svg`.                                                            |
| `logo-1024.png`             | Square logo, 1024 × 1024, white padding all round so a circular crop doesn't clip it.                                      |
| `logo-720.png`              | The same at 720 × 720.                                                                                                     |
| `google-cover-1080x608.jpg` | Google Business Profile cover photo. Everything sits in the middle square, so crops keep it.                               |
| `apple-cover-1600x1040.jpg` | Apple Business Connect cover photo (minimum 1600 × 1040), same design.                                                     |
| `logo-horizontal.png`       | Logo with the name beside it, on white. For letters, documents and email footers.                                          |
| `link-preview-1200x630.jpg` | The picture shown when a link to the site is shared. The build redraws it (`src/pages/og.jpg.ts`), so this is only a copy. |

The name and "LOSS ASSESSORS" lines in the cover use the site's fonts (Lora and Public Sans) and colours (`#0a2c4f` for the name, `#14609f` for the second line). The brand colours are in `src/styles/global.css`.

If the logo changes, redraw these from the new mark and replace the files.
