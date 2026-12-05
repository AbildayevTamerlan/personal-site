# Third-party licences

Versions are the installed versions from `package-lock.json` (ranges in `package.json`).
Each component keeps its own licence; the full licence texts are in `node_modules/<package>/LICENSE`
after `npm ci`, and at the linked repositories.

## Shipped in `dist/` (runs in the visitor's browser)

| Component | Version | Licence | Copyright | Source |
| --- | --- | --- | --- | --- |
| react | 19.3.1 | MIT | © Meta Platforms, Inc. and affiliates | https://github.com/facebook/react |
| react-dom | 19.3.1 | MIT | © Meta Platforms, Inc. and affiliates | https://github.com/facebook/react |
| scheduler (dependency of react-dom) | 0.28.0 | MIT | © Meta Platforms, Inc. and affiliates | https://github.com/facebook/react |
| react-router, react-router-dom | 7.18.7 | MIT | © React Training LLC 2015–2019, Remix Software Inc. 2020–2021, Shopify Inc. 2022–2023 | https://github.com/remix-run/react-router |
| lucide-react (only the icons used) | 1.88.0 | ISC (parts MIT, from Feather) | © 2026 Lucide Icons and Contributors; © 2013-present Cole Bemis | https://github.com/lucide-icons/lucide |
| Inter Variable font, via @fontsource-variable/inter (Latin, Cyrillic, Cyrillic Extended subsets) | 5.3.0 | SIL Open Font License 1.1 | © 2016 The Inter Project Authors | https://github.com/rsms/inter, https://github.com/fontsource/font-files |
| Tailwind CSS (generated CSS, preflight) | 4.3.5 | MIT | © Tailwind Labs, Inc. | https://github.com/tailwindlabs/tailwindcss |

The Inter font may be used, embedded and redistributed under the OFL 1.1; it may not be sold on its
own, and modified versions may not use the reserved font name. The font files are served unmodified.

The mountain silhouette, moon, city lights, status marks, medal row, favicon and monogram are
original drawings made for this site and are covered by the project's own licence.

## Build and test tools (not shipped)

| Component | Version | Licence | Copyright | Source |
| --- | --- | --- | --- | --- |
| vite | 8.4.1 | MIT | © 2019-present VoidZero Inc. and Vite contributors | https://github.com/vitejs/vite |
| @vitejs/plugin-react | 6.3.1 | MIT | © 2019-present Yuxi (Evan) You and Vite contributors | https://github.com/vitejs/vite-plugin-react |
| tailwindcss, @tailwindcss/vite | 4.3.5 | MIT | © Tailwind Labs, Inc. | https://github.com/tailwindlabs/tailwindcss |
| typescript | 7.0.2 | Apache-2.0 | © Microsoft Corporation | https://github.com/microsoft/TypeScript |
| oxlint | 1.96.0 | MIT | © 2024-present VoidZero Inc. & Contributors; © 2023 Boshen | https://github.com/oxc-project/oxc |
| vitest | 5.1.2 | MIT | © 2021-present VoidZero Inc. and Vitest contributors | https://github.com/vitest-dev/vitest |
| @playwright/test | 1.65.2 | Apache-2.0 | © Microsoft Corporation | https://github.com/microsoft/playwright |
| @axe-core/playwright, axe-core | 4.14.1 | MPL-2.0 | © Deque Systems, Inc. | https://github.com/dequelabs/axe-core-npm |
| @types/node, @types/react, @types/react-dom | 26.6.11, 19.3.3, 19.3.0 | MIT | © Microsoft Corporation and DefinitelyTyped contributors | https://github.com/DefinitelyTyped/DefinitelyTyped |

axe-core is MPL-2.0: it is used unmodified as a test tool and is not part of the website.

## Other

- Mermaid (MIT) was used only for diagrams in the planning document, not in this repository.
- Icons for GitHub and LinkedIn are deliberately not used; those links are text only.
