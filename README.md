# Loose Thread

[Ride now](https://jasonmichalas.github.io/loose-thread/) · [Production prompt](PROMPT.md) · [Browse the source](source/)

Iona and her mare Bracken have one crossing left to make. The path they gallop along is embroidered on the backs of a herd of moving mammoths. Six jumps stand between them and the calf at the far end. Pick up three gold strands on the way to mend the route.

## Riding

Choose **Ride now** for a timed run. Bracken moves forward on her own. Start holding Space on the approach to a jump and release on the pale patch of grass. The last stride matters. A missed jump or a fall off the edge costs a rescue and rewinds you to a safe spot. You can finish without collecting every strand. Clean and rescued times are stored separately in this browser.

| Action | Keys |
| --- | --- |
| Steer | A and D or left and right arrows |
| Lengthen or shorten stride | W and S or up and down arrows |
| Gather, then jump | Hold and release Space |
| Switch between saddle and follow cameras | C |
| Take over a demonstration in practice mode | T |
| Pause and resume | P or Esc |
| Restart | R |
| Toggle music | F |
| Toggle all audio | M |

On a touchscreen, use landscape orientation. Drag the steering pad with your left thumb. Use the stride and jump buttons on the right. Choose **Watch the ride** to see a complete crossing. Take over at any moment to practice without affecting your record.

## Offline and development

The root [index.html](index.html) includes the game, meshes, scans and sound. Download it and open it locally in a WebGL 2 browser. The first launch takes a moment while the course is built and its materials are compiled. A dedicated GPU helps, particularly in the river crossing and during the high views of the herd.

To rebuild from a checkout, use Node.js and npm.

```sh
cd source
npm install
npm test
node gait-audit.js
node clearance.js
npm run build
```

Open the new `source/index.html`. The top-level page is the published copy. For a browser test with Google Chrome installed, run `node fullpath.cjs keys` for the six jumps and all three seams, `node ridetest.cjs edge` for two falls and a recovered finish, or `node ridetest.cjs pad` to try the touch controls. The tests take at least a minute apiece and write their own screenshots.

## How it works

The physical route, reel inputs and scoring live in [race.js](source/race.js) and [route.js](source/route.js). The gait follows a four-beat canter and gallop cycle. The mare and rider have separate articulated poses. Hand closure interpolates across nine fitted poses. The legs, irons, leather straps and bridle follow the moving saddle. Fine guard hairs deform with the larger locks of mane and tail. The long gold strand unspools through a guide on the saddle and marks the trail.

The one-minute film uses a fixed clock, the game's scripted demonstration inputs, a directed camera and a timed sound mix. Interactive play has its own camera and timing. The video itself is separate from this repository.

## Assets and acknowledgements

- Three.js and its [license](source/THREE-LICENSE.txt).
- The fitted face and glove geometry derives from the [MakeHuman base mesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) and adult morphs. The skin texture uses cropped parts of ONLYTHEGHOSTS' older Eurasian female material from the [MakeHuman community skin pack](https://static.makehumancommunity.org/assets/assetpacks/skins01.html). The source assets are CC0. The game includes the cropped, fitted meshes and pose keys.
- [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky), [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) and [Rock Face 03](https://polyhaven.com/a/rock_face_03) from Poly Haven, [CC0](https://polyhaven.com/license).
- The game uses prerecorded Sound music, ambience and action cues.
