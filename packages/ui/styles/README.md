# Website UI

Both apps use the private `@isyuricunha/ui` workspace package. Import interactive components from `@isyuricunha/ui` and server-safe primitives from `@isyuricunha/ui/server`. Next.js compiles the workspace source directly. `website.css` imports the YuTheme design contract, Tailwind styles, typography, and syntax CSS from `vendor/` and tells Tailwind where to find the component classes.

The CSS snapshot and component source come from [YuTheme design contract 2.8.1](https://github.com/isyuricunha/yutheme/tree/30817d72c91144554da2602d07ef55fe30b1de82). The local components use stable `class-variance-authority` and the workspace's `motion/react`. The table components keep the TanStack Table v8 API. Update the vendored CSS and `theme-contract.json` together, verify the CSS SHA-256 against `cssSha256`, and keep the upstream license and notices in `vendor/`.

Both apps use Dark and preserve the website's syntax comment color (`#87826f`). Their root providers also mount [Starfield Depth](https://github.com/isyuricunha/yutheme/blob/30817d72c91144554da2602d07ef55fe30b1de82/src/effects/starfield-depth.ts) behind the page. The source in `../effects/vendor/` is unchanged from the same revision and covered by the notices in `vendor/`. The effect uses a static frame when reduced motion is enabled.
