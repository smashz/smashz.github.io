# smashz.github.io

Source for https://smashz.github.io — the landing page with a **Tools** section.

- `index.html` — the page (dark purple theme); the icon/brand is the SHEngine gear logo.
- `logo_s.svg` — the SHEngine gear logo (favicon, header brand, SH-Reversed card tile).
- `sh-reversed.json` — the SH-Reversed link record, written by `release-git.sh` (a `.deb` release,
  or `-main` which releases on this repo): kind, tag, file, url, size, md5, date, version,
  package. The SH-Reversed card shows **Download .deb** from it (with a baked-in fallback).
- No ipa / AltStore-source links at the moment — the AltStore source lives in `smashz/ipa-repo`
  (https://smashz.github.io/ipa-repo/apps.json).
- `tweaks/` — jinsb source (built): add https://smashz.github.io/tweaks/ in the jinsb app Sources tab. `repo.json` lists the tweaks: script tweaks (`tweaks/<Name>/tweak.js`) and app tweaks (`tweak-source/apptweaks/<Name>/package.json` + `.deb`, served from `tweaks/debs/` and installed by the app to Documents/tweaks). `tweaks/apps.json` is the tweaks app list (SH-Reversed .deb link). Source files live in `tweak-source/`; rebuild with `tools/make_source.py tweak-source -o tweaks`. Release with `release-git.sh ... -jinlb` commits to `tweaks/apps.json`.
