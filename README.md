# STOOP

[MIT](LICENSE) · Work in progress. A peregrine in training.

Run `npm ci && npm run build` then open index.html locally. No server or network required after building.

## Flight, aim and pursuit studies

These are design readings of project pages and published results, not playtests.

* [Dogfight Cataclysm](https://devpost.com/software/dogfight-cataclysm), second in game development. Single-key momentum and scanned art. Let the dive carry through release. Engine unconfirmed.
* [Restless Wing Syndrome](https://leko20.itch.io/restless-wing-syndrome), first for fun. GameMaker Studio 2 uses a flap meter for automatic wing beats. Signal an impending pullout with wing extension.
* [Whack-A-Fly](https://devpost.com/software/whack-a-fly), hardware runner-up. The Unity game lets repeated feints exhaust a fly’s response. Make a drone trick reversible within a single run.
* [Delta-V Racing](https://devpost.com/software/delta-v-racing), honorable mention. Phaser renders the race while Matter.js checks collisions. Separate flight integration from drawing to replay the same pursuit.
* [KILLOVER](https://quentindelvallet.itch.io/killover), Mark’s Favourite. Godot replays earlier opponents in short loops. Keep the target legible when paths cross.

[Contest requirements](https://cloud9.devpost.com/details/submission-specifics) · [Rules](https://cloud9.devpost.com/rules)

## Coastal flight study

Click to fly, steer with the pointer and hold to dive. Reload to reset. Open index.html?reel for the scripted three-dive camera test, or index.html?play for instant steering. After the local build the game assets are inside bundle.js.

This is one stretch of coast. The drone follows a relative path for the camera test. Catching, scoring, collision with the dressed cliff and a trained opponent are outside this view. The separate practice layout is still a prototype.

The Blender source in art/peregrine.py generates one skinned mesh with 11 bones. mantle.js drives wing joints from the flight state. The same vertices from ledge.js feed both Three.js and a Cycles diffuse bake in art/bake.py. The coast shader samples the mesh waterline for surf. The noise lookup technique comes from the Sketchline graphics study.

### Visual trials

* 00–02 moved the face out from behind the shoulder and broke up uniform rock bands.
* 03–05 replaced the line of rounded boulders and toned down glare.
* 06–07 widened the chase camera when the bird opened its wings.
* 08–09 added indirect light and irregular faults.
* 10–11 opened the cove and corrected foam extending over deep water. Selected 82122b5.
* 12 exposed a comb of feather tips with the wrist folded. Retained in 6210c65 for comparison. Rolled back to the broader overlap in 11.

On the development Mac, a 1920 × 1080 WebGL canvas with automated browser pointer movement and two clicks averaged 119.4 animation callbacks per second across 2,125 intervals (95th percentile 8.7 ms). The timed camera route averaged 119.5 over 2,142 intervals. These short recorded runs measure frame scheduling. They do not establish long-session performance.

## Archived bird test, December 26

In the earlier standalone prototype the six-second cycle ran at wall-clock speed. Append #0 for glide, #1.5 for folding, #2.4 for dive, #3.7 for opening or #4.1 for the grab. Use ?poses for the grid.

The first folded silhouette split above the tail. Retracting the feet, changing the wrist sweep and overlapping shoulder feathers helped. The first recording also cropped a wing. The wider view keeps it visible. The wing panels still hinge together and the profile lacks a convincing neck. The talons reach but don't yet hold anything. This fails the close camera realism check.

The moving bird alone averaged 120 browser frames per second across 492 intervals in 4.1 seconds on the development Mac, with a 9 ms 95th percentile interval. This measures browser animation callbacks, not delivered video frames or gameplay performance. No course or AI yet.
