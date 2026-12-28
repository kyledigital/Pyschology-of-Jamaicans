# Bowl Fi Bat · Salt Lane

Salt Lane is a fictional, closed community lane. The scoring marks and the 12-turn format are game rules. The cultural notes in How to play link to the Jamaica Observer’s [schoolyard account](https://www.jamaicaobserver.com/2024/03/10/vision-primary-school-cricket/) and [homemade bat account](https://www.jamaicaobserver.com/2025/07/15/true-servant-cricket/).

The Salt Lane player kit in `salt-kit.glb` was built in Blender 4.5. It contains a weighted, 16-joint body and eight keyframed motion controls for batting and bowling. Three.js samples those controls on the game clock, positions the hands on the board bat and adapts the fielders’ reach to the ball. The two heads come from the existing Learn Jamaica Jelly stand visitors. The bat, wicket, lane dressing, camera and shots were made for this game.

The terraced homes, gates, plantings and trees were assembled for Salt Lane. Original AI-generated texture sheets provide the distant ridge and sky, house surfaces and foliage. The shopfronts, palms and utility poles come from the Probox library. The faces and clothing use existing Jelly King textures. Road, plaster, bark and timber reuse the site's local copies of Poly Haven [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Gravel Road](https://polyhaven.com/a/gravel_road), [Leaf Scattered Gravel](https://polyhaven.com/a/leaf_scattered_gravel), [Palm Bark](https://polyhaven.com/a/palm_bark) and [Wood Table](https://polyhaven.com/a/wood_table) under [CC0](https://polyhaven.com/license).

Audio uses the site's Dandy Shandy soundscape plus original Web Audio synthesis. Short spoken reactions require a local English speech voice and fall back to on-screen feedback. No hosted voices, music or sampled recordings.

Only the 12-ball innings has a Yard Legends board. The judge replays the ordered shots (120 Hz tick, direction, power or a null for no shot) against the same deliveries as the browser. Run the checks from the site root with `node --test server/legends/cricket-check.cjs server/legends/check.cjs`.

Play a friend uses the shared Yard Link signalling and direct WebRTC channel. Each side simulates the same six deliveries per over from the inputs. A new match swaps the opening roles. Friendly results are unranked and never submitted to Yard Legends. Test with `node --test server/legends/cricket-friends-check.cjs`.
