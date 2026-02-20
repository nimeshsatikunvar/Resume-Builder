# Resume Builder

## Root config for EAS commands

This repository includes root-level Expo metadata files so EAS can run from the repo root without errors like:

- `Failed to read "/eas.json"`
- `Failed to read "/package.json"`

## Build options

Run EAS from root:

- `npm run eas:build:android`
- `npm run eas:build:ios`

Or run from the app directory directly:

- `cd frontend && npx eas build --platform android`
- `cd frontend && npx eas build --platform ios`
