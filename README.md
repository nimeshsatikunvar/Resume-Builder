# Resume Builder

## Root config for EAS commands

This repository includes root-level Expo metadata files so EAS can run from the repo root without errors like:

- `Failed to read "/eas.json"`
- `Failed to read "/package.json"`

## Node.js requirement

This project now requires **Node.js 20.19.4 or newer** because `react-native@0.81.5` enforces that engine range during dependency installation.

If you see an error like `Expected version ">= 20.19.4". Got "18.x"`, switch Node versions first, then reinstall dependencies.

## Build options

Run EAS from root:

- `npm run eas:build:android`
- `npm run eas:build:ios`

Or run from the app directory directly:

- `cd frontend && npx eas build --platform android`
- `cd frontend && npx eas build --platform ios`

## EAS build configuration

If you run Expo EAS commands from the repository root, this project now includes a root-level `eas.json` so EAS can load build profiles correctly.

You can run builds from either location:

- From root: `npx eas build --platform android`
- From frontend app folder: `cd frontend && npx eas build --platform android`
