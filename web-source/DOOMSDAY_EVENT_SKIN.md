# AtaVision Doomsday event skin (preview only)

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

## Release safety

Do not publish this artifact to `atavision.ir` until a separately operated, server-side rollback has been implemented and tested to restore the exact approved stable deployment 168 hours after a successful event deployment. The current GitHub Pages workflow publishes from `main`; this opt-in build does not change that workflow or establish a rollback. Do not put the event build on `main` or trigger a production Pages deployment as a substitute for rollback. No countdown, expiry, deployment, or automatic restore is claimed by this implementation.
