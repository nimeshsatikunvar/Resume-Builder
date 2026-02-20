# Resume Builder

## EAS build configuration

If you run Expo EAS commands from the repository root, this project now includes a root-level `eas.json` so EAS can load build profiles correctly.

You can run builds from either location:

- From root: `npx eas build --platform android`
- From frontend app folder: `cd frontend && npx eas build --platform android`
