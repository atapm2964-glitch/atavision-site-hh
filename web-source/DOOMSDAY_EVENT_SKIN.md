# AtaVision Doomsday event skin

This is a temporary visual layer for the existing AtaVision site. It keeps the existing routes, learning content, application flows, language/theme controls, and user data code in place. The cinematic hero artwork is original, contains no franchise logos or character likeness, and is bundled as `src/assets/doomsday-hero.webp`.

## Opt in locally

From `web-source/`, run:

```sh
VITE_DOOMSDAY_EDITION=1 npm run dev -- --host 0.0.0.0
```

For a production-format **local artifact only**:

```sh
VITE_DOOMSDAY_EDITION=1 npm run build
```

Without `VITE_DOOMSDAY_EDITION=1`, the normal stable AtaVision appearance remains the default. The environment setting is compiled into the frontend; it does not provide a timed rollback or server-side deployment control.

## Production deployment and restoration

Production deployment is an explicit GitHub Actions `workflow_dispatch` on `main` with both `deploy_to_pages=true` and `doomsday_edition=true`. Normal pushes and manual dispatches with `doomsday_edition=false` build the stable appearance. The workflow protects the compatibility build from being altered by the event flag.

This edition has **no automatic expiry or rollback**. It remains live until an operator manually deploys the stable appearance (`deploy_to_pages=true`, `doomsday_edition=false`) or publishes a later release. Do not represent the event skin as scheduled to end; preserve the pre-event backup and its restoration instructions for a manual return.
