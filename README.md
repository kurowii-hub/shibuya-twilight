# SHIBUYA TWILIGHT

Open **SHIBUYA TWILIGHT.html** in a WebGL 2 browser. The file contains the game, Three.js, shaders and all rendering and audio code. It plays offline. Rotate a phone to landscape and tap **Start Run** to enable sound. The fullscreen control is on the title screen.

## Gameplay

[Download the 22-second gameplay preview with sound (MP4, 22.7 MB)](https://github.com/kurowii-hub/shibuya-twilight/releases/download/v1.0.0-debug/SHIBUYA-TWILIGHT-preview.mp4)

![Jumping toward a trail of golden notes on a neon-lit street, with the virtual stick and action buttons visible](docs/screenshots/melody-run.png)

| Train crossing | Photo mode |
| --- | --- |
| ![Approaching the crossing as a train passes behind the striped gates](docs/screenshots/train-crossing.png) | ![The heroine making a peace sign with the zoom and blur controls visible](docs/screenshots/photo-mode.png) |

## The last train

You have 60 seconds to collect at least 12 golden notes and 3 pink blossoms, then reach the striped crossing 84 metres away. Jump to reach high pickups. The timer stops during rhythm challenges and photo mode. Each successful rhythm tap adds one second. The crossing arms lower during the last five seconds.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move | Drag the left stick | WASD or arrows |
| Flip | Tap Jump twice | Space twice |
| Dash | Tap Dash when the border lights up | Shift or X |
| Turn the camera around | Circular arrow | R |
| Start a rhythm challenge | Play Beat inside a cyan ring | E |
| Play along | Tap as each note enters the ring | Space |
| Take a picture | Camera button | P |
| Pause or resume | Pause button | Escape |

At each of two vending machines and one street performance, play an eight-note phrase. Four hits in a session unlock Lagoon. Five consecutive hits unlock Double V. Finish a run for the Sunset outfit and Sunshine pose. Collect all six blossoms in one run for Wisteria. Outfits, poses, sound preference and best score persist in local storage.

In photo mode, drag the scene to orbit, adjust zoom and blur, cycle through poses and outfits, and press the shutter for a PNG without controls. The eye button hides the controls until the next tap. Android 10 and later save into Pictures/Shibuya Twilight. Earlier Android versions use a document picker.

## Build

The web build uses esbuild to inline the Three.js modules, styles and game code in one HTML file. It generates identical copies at the project root and in dist/index.html. No web server or package manager is needed to play the finished HTML.

```sh
npm ci
npm run build
```

The Capacitor 6 project targets Android API 35 and sets a minimum API of 24. Use a current Android System WebView with WebGL 2 support. The initial Android build needs a JDK, Android SDK platform 35, the Android build tools and network access for build dependencies. The Gradle wrapper is included.

```powershell
npm run android
Set-Location android
.\gradlew.bat :app:assembleDebug
```

The generated file is in android/app/build/outputs/apk/debug/app-debug.apk. Use your own release signing key for distribution. The debug APK is for testing. It does not request the Internet permission.

## Implementation

- src/hero.js builds the articulated character, lofted hair and pleats, painted eyes, animations and spring motion.
- src/engine.js contains the cel and outline shaders, projected character shadow, planar reflections, ACES filmic mapping, bloom and depth-based photo blur.
- src/art.js and src/world.js generate the panorama, sign atlas, buildings, trees, train, petals and pickups.
- src/audio.js schedules an original 128 BPM synth arrangement and effects on a shared Web Audio clock.
- src/play.js handles the run, input, scoring, rhythm timing, outfits and photography.
- android/app/src/main/java/com/twilight/shibuya contains the immersive landscape activity and gallery plugin.

## Verification

Set CHROME_PATH to your Chrome executable if it is outside the default Windows location. Run `npm test` for the 844×390 touch and gameplay checks. This makes a separate test build in qa/tmp with instrumentation excluded from the distributed game. Run `node qa/look.mjs` after building for screenshots and a short frame timing sample of the standalone HTML.

`node qa/device.mjs` opens a 16-second Chrome benchmark on a connected, authorized Android device using a temporary loopback-only server and ADB reverse forwarding. Set the ADB environment variable to the adb executable if needed. The benchmark moves straight down the street, records requestAnimationFrame timings in qa/android-fps.json, and removes its reverse port at completion. Do not use this benchmark while interacting with the phone.

The measured Redmi Note 4 used an Adreno 506, Chrome 103, a 732×356 CSS viewport and a 778×378 drawing buffer. Eight two-second samples averaged 59.1 FPS, ranging from 55.1 to 60 FPS. This short browser run covered a straight traversal. Sustained performance may vary with device temperature and load. The game limits internal resolution on older mobile GPUs and reduces it further during prolonged slow frames. Photo mode uses a larger pixel budget.

The headless 844×390 Chrome check on a desktop Radeon GPU averaged 60.05 FPS over 179 frame intervals. A full run collected 23 notes and all 6 blossoms and reached the crossing with 44 seconds left after the rhythm bonus. The test also exercised simultaneous touch movement and actions, a forced timeout, replay, persistence and PNG export. Run `node qa/offline.mjs` to check for remote requests, audio signal, mute and portrait handling.

The APK was built and signature-verified. Its embedded HTML matched the standalone file by SHA-256. The APK was not installed on the test phone, so its native gallery write path remains untested.
