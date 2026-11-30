# Web Half-Life Model Viewer [![Deploy](https://github.com/danakt/web-hlmv/actions/workflows/deploy.yml/badge.svg)](https://github.com/danakt/web-hlmv/actions/workflows/deploy.yml)

This repo contains the source code powering [danakt.com/web-hlmv](https://danakt.com/web-hlmv). It lets you look at Half-Life and other GoldSrc models (`.mdl`) right in the browser, on any system or phone, with nothing to install: play their animations, switch body parts and check how a weapon looks in first person. The interface is inspired by *[Jed's](https://github.com/NeilJed) Half-Life Model Viewer*.

![Screenshot](./screenshot.png)

## Features

- Open a `.mdl` file with the button or by dropping it on the page. The file is read in the browser and is not uploaded anywhere
- Play sequences: pause, step frame by frame, change the speed
- Switch body parts and see the model summary: bones, hitboxes, textures and more
- View `v_` weapon models from the player's eyes, with FOV, crosshair, guidelines and the right hand option
- Chrome and additive textures
- Works on phones
- Keyboard shortcuts: <kbd>Space</kbd> plays and pauses, <kbd>←</kbd> <kbd>→</kbd> step frames

Open [danakt.com/web-hlmv?demo](https://danakt.com/web-hlmv?demo) to start with a model loaded.

## Supported models

GoldSrc models, MDL version 10. Not supported yet:

- textures stored in a separate `*T.mdl` file
- sequences stored in separate `*01.mdl`, `*02.mdl`… files

## Development

Requires Node.js 24 or later and Yarn.

```sh
yarn          # install dependencies
yarn start    # dev server
yarn test     # tests
yarn build    # production build into dist/
```

Every push to `master` is deployed to GitHub Pages by the [Deploy](.github/workflows/deploy.yml) workflow.

## Todo

- Add viewing textures: 2D preview, UV map, export to PNG, texture flags
- Show bones, hitboxes, attachments and eye position
- Add render modes: wireframe, flat and smooth shading
- Add ground with mirroring
- Add skin families and bone controllers
- Show sequence events
- Make parsing and processing models in worker

Create an [issue](https://github.com/danakt/web-hlmv/issues) to offer new features.

## License

[MIT](LICENSE) © 2019–2026
