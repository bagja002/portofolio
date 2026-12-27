# Bagja Lazwardi, portfolio

You arrive on a fishing boat, walk ashore to **Bagja's Garage**, meet Bagja at his desk, and read
the portfolio in six books whose pages turn. First or third person, in the browser. The original
scrolling page is still there at `?view=page`, and is what browsers without WebGL 2 get.

    npm install
    npm run dev
    npm test        # movement, collision, boat to garage to every book, engine sound
    npm run build

## Where things live

| Change | File |
| --- | --- |
| Facts, projects, links, Bagja's lines (both versions read it) | `src/content/portfolio.js` |
| The prose in the six books | `src/content/books.js` |
| Book list, covers, page layouts | `src/room/pages.js`, drawings in `src/room/sketches.js` |
| Page turning | `src/room/book.js` |
| Scene, opening shot, conversation, guidance | `src/room/world.js` |
| Walking, running, collision | `src/room/player.js` |
| Sky, sea, smoke, flag | `src/room/atmosphere.js` |
| Engine, water, gulls, footsteps (all synthesised) | `src/room/audio.js` |
| Garage hall | `blender/build_room.py` |
| Boat, quay, shopfront | `blender/build_harbour.py` |
| Visitor and Bagja | `blender/build_character.py`, motion in `src/room/character.js` and `src/room/bagja.js` |

## Rebuilding the 3D assets

Only needed after editing something in `blender/`. Takes about six minutes on an M4.

    python3 blender/textures.py
    for n in room harbour; do
      Blender -b --factory-startup --python blender/build_$n.py
      Blender -b --factory-startup --python blender/denoise_light.py -- $n
      python3 blender/encode_light.py $n
    done
    Blender -b --factory-startup --python blender/build_character.py

The build scripts write geometry, colliders and book positions together, so the lightmap must be
denoised and encoded again after every baking run. For a quick look without baking, add
`-- --nobake --preview out.png x y z tx ty tz lens`. Edits made by hand in the `.blend` files are
overwritten.
