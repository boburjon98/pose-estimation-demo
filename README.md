# pose-estimation-demo

**[Live demo](https://boburjon98.github.io/pose-estimation-demo/)** · Live pose tracking (MoveNet)

Real-time human pose tracking in the browser with **TensorFlow.js MoveNet** (SinglePose Lightning).

![preview](preview.png)

## Features

- Live skeleton overlay (17 COCO keypoints)
- FPS + average confidence HUD
- WebGL backend when available
- Camera frames never leave the device
- GitHub Pages deploy workflow

## Stack

| Piece | Choice |
|-------|--------|
| Model | MoveNet SinglePose Lightning |
| Runtime | `@tensorflow-models/pose-detection` |
| UI | Vanilla HTML/CSS/JS |

## Run locally

```bash
python -m http.server 5173
```

Open `http://localhost:5173` (camera requires localhost or HTTPS).

## Deploy

Push to `main` runs `.github/workflows/pages.yml`.  
In the repo: **Settings → Pages → Source = GitHub Actions**.

## License

MIT
