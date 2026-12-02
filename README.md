# AtaVision 88.0.0.8 — GitHub Pages

Public static website build for AtaVision.

## Required structure
- `index.html` — main entry point
- `art/` — 88 full-resolution image data files loaded on demand
- `CNAME` — custom domain `atavision.ir`
- `.nojekyll` — serve all static paths without Jekyll processing

Keep the `art/` folder beside `index.html`. Do not rename files or folders.

## GitHub Pages
Configure Pages to deploy from branch `main`, folder `/ (root)`. The custom domain is `atavision.ir`. DNS must be configured separately at the authoritative DNS provider before HTTPS can be enforced.

## Security
Do not add private issuer tools, signing keys, API tokens, passwords, `.env` files, or other secrets to this public repository.
