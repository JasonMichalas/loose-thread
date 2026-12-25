# Loose Thread · Headwind

## Direction for the second performance

Start a few strides before the first crossing. Frame Iona's eyes, both reins and Bracken's head against the mountains. Start to pull out as the mare raises her nose. Give the rider enough headroom throughout. Pass the shoulder into a following shot as the first jump approaches. Use the same race simulation, original music and hoof timing as the first performance.

Give Iona an older face. Sculpt a continuous profile from the nasal bridge to the tip, with creases around the mouth, some asymmetry in the corners, eyelids that close over the eyes and a jaw that moves with breathing and exertion. Keep the line between the lips narrow in a relaxed expression. Light the cheeks and eye sockets with soft reflected sky. Preserve the fabric grain and seams on the ivory cap and frame her face with loose silver hair. The strap must follow the jaw.

Use individual knuckles and thumbs inside worn leather gloves. Let the fingers tighten as the mare gathers. The reins come from the bit on both sides, wrap around the neck and enter each hand beneath the little finger. Check the wrists and wrists' seams in close shots on approach, in flight and as she sits down. Articulate the mare's ears and lids, follow the arc of the muzzle and break up the black mane with finer streaming hairs. Keep the golden thread legible. Show where it feeds from a windlass on the saddle and leaves by a guide clear of the mare's coat.

Give the first and last meadow a real peaty bridle path with patches of grit breaking through the turf, layered folds across the fells, warm backlight on the plants and cool shadow on the rock. Use photographic ground relief, a latitudinal sky probe and several overlapping ranges with different amounts of erosion and haze. The ever-changing width of the trail, its woven selvedge and the enormous animals below are where the world can do things that a real landscape cannot.

The original design brief follows. Some parts are goals for future development. The README describes how to play the shipped version.

---

# LOOSE THREAD

**Ride a race across the embroidered blankets of a migrating herd of mammoths. The gaps between them change with every step.**

Build a cross-country equestrian game on a centuries-old procession of enormous woolly mammoths. For the first few strides the world looks like late-afternoon Scottish moorland. Then the path behind the horse unravels, the grass frays into great lengths of wool and the entire valley starts sliding through an enormous loom. The reins hold the last strand capable of stitching the world back together. The route you gallop is the seam you leave behind.

## Rider, mount and motion

Use a sturdy dark bay mare called Bracken with a rough cream star on the forehead, cream socks on opposite legs, russet muzzle, attentive ears and a subtly uneven mane. Her rider is an older woman in a bottle-green riding coat, grey braid, weathered gloves, russet boots and an ivory riding cap. Give the horse the largest share of the frame. Use a broad, muscular shoulder, a moving scapula, a ribcage that expands on effort and tendons that compress into the fetlocks. The mane and leather reins should respond to speed and wind independently.

Build a convincing four-beat gallop with a period of suspension, correct left and right leads, a weight shift across a change of lead and feet locked on the loaded half of each stride. Use a separate rein spline from the bit to each glove. Let the rider come out of the saddle and fold at the hips over a fence. The animal raises its head, gathers, pushes through the hind legs, tucks the forelegs and extends one leading forefoot before the rider sits back. Avoid any stiff board-like jump.

## The game

Use A/D or drag to guide a curved line. W urges the horse to lengthen the stride, S collects before a jump. Hold Space to gather and release to jump. Offer the same actions with thumb steering and a large pressure-free jump pad. Takeoff follows the next plausible hind-foot plant within a forgiving buffer. Indicate the good takeoff area with a change in grass and the ears tipping forward. Keep an inexperienced player in a natural canter. A skilled rider can take shortcuts by jumping earlier and further.

Feed three breaks in the embroidery by crossing the loose ends of gold seams. Each successful stitch opens a new path in front of you. Miss one and a lower detour remains. Take the safe length or a faster line across moving shuttles. Let the player see the path reform under the hooves. Finish by tying off the loose end at the last knot. Reward uninterrupted stride and collected seams separately.

If the edge unweaves under the mare or a failed leap drops into the bare warp, horse and rider dissolve into ribbons of colored thread. Keep it gentle. The loom winds them back into complete silhouettes at the last sound seam after about 1.5 seconds and counts a lost life. A small clipping of brush should bend and slow you instead. A safe bank must be visible after each recovery.

## World at two scales

An endless landscape of heather, birch copses, blackthorn hedges, ruined dry-stone dykes and a little mirrored loch is made from the same few materials. Grass blades resolve into twisted silk at the hoof. A real copper thimble fills the skyline like a hill fort. A bobbin turns among the clouds. A leaping embroidered stag breaks free of the background, briefly keeps pace and veers away. Keep the shadowed underside of the tapestry almost black so the unraveling silhouettes feel enormous.

## A mountain range with a heartbeat

The heather is the wool on embroidered ceremonial saddlecloths. The mountain range is alive. Give each painted valley its own walking mammoth beneath it. The player runs between ridges woven into blankets hundreds of metres long while an invisible loose end is unraveling the world. Start with one great ivory tusk lifting through the landscape beside a jump. Pull back to reveal the heads, ears and swaying copper bells of a herd crossing an endless lavender salt flat where spring sunlight glints off thin rainwater. Late daylight makes the black silhouettes overlap without blending together.

At the crossings, predict the relative displacement of two walking platforms. Let the mare look across before committing a jump. Match pace to align the edge of a hanging tassel with a second blanket. Fail and the threads unravel. Catch a gold end and the rider literally stitches two blankets into one bridge for the calves behind her. Build the growing seam from a swept braided tube with alternating in-and-out stitches. Anchor the ends on the animated harness bones. A small calf under the last bridge should reach it just in time. Pan to its trunk touching the new hem as the score comes up.

Build three distinct mammoth heads with asymmetric worn tusks, slate trunks, moist eyes and long tawny guard hairs moving in clumps. Cast footfall tremors through the water far below. Use hierarchical gait offsets for the herd. Simulate only the close fringe as flexing strands, reserving anisotropic fur shells and distant detail mips for the rest. No two backs should crest together. Give the mare the weight of an animal, the blanket the softness of cloth and the herd the apparent mass of a continent.

## Twelve rendering decisions

1. **Physically based rendering (PBR).** Separate brushed horsehair, sleepy wool, satin threads, saddle leather and beaten copper. Use an anisotropic sheen lobe oriented along each yarn's tangent.
2. **Procedural noise.** Distort large fields with broad wind patches. Vary yarn dye, twist and flyaway fibres at successively smaller scales using stable strand IDs.
3. **Normal mapping.** Let slanting light read the over-under weave and shallow grain of the bridle. Reserve actual swept curves for the loose ends and hero threads.
4. **Roughness map.** Place high polish at the girth buckle and worn saddle seat. Use much broader highlights on the fleece and dappled flank.
5. **Ambient occlusion.** Seat the rider, overlap the saddle blanket and ground loaded hooves. Bake interlaced crevices sparingly to avoid crushing the greens. Extend the grounding to the broad woolly feet of distant mammoths in the salt pans.
6. **Subsurface scattering.** Use transmission on the thin edge of a backlit ear, the amber mane tips and pale combed wool in silhouette.
7. **Planar reflections.** Reflect the approaching horse and looming shuttle in the still loch. Clip the reflected view below the shore and break the image when hooves enter.
8. **Soft directional shadows.** Use low light across the direction of travel. Let the giant weaving comb sweep a moving striped shadow over the jump.
9. **Fresnel rim light.** Pick up a thin brush of sun around the mare's neck and the outer guard hairs. Fit the color to the low sun.
10. **Water caustics.** Project warm ripples onto the shallow stones at the ford. Drive their direction from the same velocity field as the hoof splashes.
11. **Volumetric lighting.** Place valley haze behind the horse, a little wool lint below the loom and a broken band of low sun through the frame. Fine pink salt dust rises behind the moving herd, crossing the sun in the direction opposite the riders.
12. **ACES filmic tone mapping.** Hold rich green-black cloth and strong red thread while rolling off the warm glare on the gold stitching.

## One minute in the game

- **00–04** Begin alongside hooves hitting turf at full gallop. An ivory tusk sweeps up beside the galloping horse and the nearest hill comes undone into ropes of green silk. Swing behind the rider as she clears the first rip.
- **04–14** Collect the stride and vault a dry-stone dyke. The leaping stag keeps pace behind it. Reveal an entire herd of city-sized mammoths beneath the heather.
- **14–24** Find the first gold end, cross the shallow ford and see a bright seam run across the broken shore just ahead of the horse. Let the reflection shatter into spray.
- **24–35** Follow an unfurling strip of embroidery up above the old landscape. The next mammoth steps forward, bringing the shuttle into position. Jump across it, looking down between the strands.
- **35–46** Show the reverse of the tapestry and its loose knots. Carry the second seam through a gap as the comb lifts. Hold a low three-quarter view on the landing.
- **46–56** Catch the third stitch, outrun the disappearing field and jump through the open eye of a giant embroidery needle. Pull the last loop tight.
- **56–60** Pull out to watch a calf crossing the player's stitched bridge between the two mammoths. Let the mare flick an ear as the score settles into the woven border.

Use an original galloping folk score with rapid bow attacks, frame drum and a broad orchestral release. Let the hoof timing come from the rig, switching texture from grass to timber to wet stone. Test the gallop in profile, disappearing grass, silk highlights, reflected horse and final seam under heavy compression.

## Human performance

Fit the saddle around a real rib cage and let weight move through the stirrup irons. The rider's heels, knees and hips absorb each footfall at slightly different times. Her spine and elbows settle later. Keep the reins continuous from the bit to the glove through the entire jump. Give the rider a glance, breath and a brief tightening of the fingers before the mare gathers. Audit the contact of each hoof on the moving cloth, the position of both boots against the saddle and the give of the hands at the highest point of a leap.

Study the athlete at full speed and one-quarter speed. Check frontal, side and low three-quarter views at the same instant. Measure sliding in local contact coordinates. Check bent joints, fingertips, hair, cloth and carried objects for disappearing parts or intersections. Test slow and fast input, transitions in both directions and recovery from failure. Preserve player control throughout.

## Refinement passes

Give this world a minimum of two hours of active development, rendering, inspection and refinement. Record the work and the changes at matching camera positions. Exclude time between work sessions. Continue beyond the minimum when the movement or image still needs improvement.

Examine a full gallop cycle from the side with and without the saddlecloth rising. Look for actual hoof contact, the contraction of the hindquarters and the rider lifting from the saddle. Compare the weight of the mare to the much slower mammoths. Make each successful seam remain visible so the audience can trace the rescue route in the final shot.

## Build, capture and prove it

Use Three.js and WebGL 2 with local assets and an offline entry point. Go straight into a live view. One high-detail default, no quality menu. All hero objects must have depth, a back side and a believable silhouette in motion. Use bevels, weighted normals, tangent-space detail, real articulation and parallax. No stickers, looping video backgrounds or camera-facing actors. Use sRGB for color textures, linear data for normal, AO and roughness, linear-light shading, appropriately filtered mipmaps, anisotropic texture filtering and a single display transform. Prewarm the expensive materials. Profile GPU time, frame-time spikes, draw calls, overdraw and texture memory before cutting detail. Batch repeats, use instancing, frustum culling and stable LOD transitions. Keep the hero sharp and preserve shadow casters outside the view.

Run deterministic fixed-step physics with interpolated poses. Record actions, events and a seed. Test keyboard, touch, lost focus, deliberate death, recovery, a second failure, a clean win and replay. Restore a safe moving state on retry, clear held inputs, count the death once and keep a clean-run record separate. Give the player a short readable controls guide, pause, restart and mute. Save personal bests locally. Avoid mid-run pop-ups and constant timers. Build a legible finish with actual performance data.

Capture the real playable simulation. Every major action in the film must be reachable by a player. Label scripted inputs and any camera-only changes in the delivery notes. Start on action at frame zero. Preserve a native landscape 3840 × 2160 master at 60 fps where supported, exactly 3,600 distinct samples for a 60-second cut. Use strong anti-aliasing, coherent specular filtering, gradual focus changes and no baked bars. Make a separate sharing file if space permits. Commission original instrumental music and effects through Sound. Sync impacts to the game event log, leave headroom and listen on small speakers.

Watch difficult sequences in motion in separate low-bitrate 400p and 720p phone simulations. Check the first and last frames, presentation timestamps, duplicate frames, complete audio, sudden exposure steps and transitions during fast movement. Correct defects at source and retest. Distinguish local checks from platform playback. Deliver the playable build, source, this prompt, controls, master and honest verification notes. Measure sizes and performance before quoting them. Keep everything local until publication is requested.
