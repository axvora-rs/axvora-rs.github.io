# Licensing — third-party notices and the sharp/libvips question

Resolved 2026-12-21 for the GitHub Pages deployment. This replaces the open
LGPL exception previously recorded in `docs/engineering-platform.md`.

## Conclusion

The deployed artifact (static export in `out/`) contains **no native code at
all**: only HTML, CSS, JavaScript, fonts and images. It therefore does not
distribute libvips (LGPL-3.0-or-later) or any other native library, and no
LGPL obligations arise from publishing the website.

## Evidence (2026-12-21, canonical repo)

| Check                           | Result                                                                                                           |
| :------------------------------ | :--------------------------------------------------------------------------------------------------------------- |
| `next/image` imports in `src/`  | 0 (`grep -rn "next/image" src/`)                                                                                 |
| Native files in export artifact | 0 (`find out -name "*.node" -o -iname "*sharp*" -o -iname "*vips*"` → empty)                                     |
| `sharp` in `package.json`       | absent; present in `bun.lock` only as Next.js's **optional** dependency (`@img/sharp-*`, `optionalDependencies`) |
| Client chunks referencing sharp | 0 (checked 2026-12-21 release candidate)                                                                         |

`sharp` is used by Next.js only for `next/image` optimization, which this
site does not use. The Node-server deployment (`bun run start`) likewise
never loads it for this codebase; enabling image optimization in future
would require a fresh LGPL assessment before deployment.

## License inventory

`bun run license:check` inventories all lockfile packages (842 at last run:
MIT, ISC, Apache-2.0, BSD, MPL-2.0, LGPL-3.0-or-later via the unused
optional `sharp` native packages, and others) and fails on unknown or
disallowed licenses. `bun audit` reported no vulnerabilities (2026-12-21).

The site's own license is Apache-2.0 (`LICENSE.md`). Third-party notices for
the JavaScript/CSS actually shipped are covered by the packages' own license
files in the lockfile inventory; no additional notice file is generated
because the artifact ships no native binaries and no unlicensed code.
