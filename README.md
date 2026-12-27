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

## Bird test, December 26

The six-second cycle runs at wall-clock speed. Append #0 for glide, #1.5 for folding, #2.4 for dive, #3.7 for opening or #4.1 for the grab. Use ?poses for the grid.

The first folded silhouette split above the tail. Retracting the feet, changing the wrist sweep and overlapping shoulder feathers helped. The first recording also cropped a wing. The wider view keeps it visible. The wing panels still hinge together and the profile lacks a convincing neck. The talons reach but don't yet hold anything. This fails the close camera realism check.

The moving bird alone averaged 120 browser frames per second across 492 intervals in 4.1 seconds on the development Mac, with a 9 ms 95th percentile interval. This measures browser animation callbacks, not delivered video frames or gameplay performance. No course or AI yet.
