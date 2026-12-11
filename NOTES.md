# Notes
- Built: Magic, a draw-a-shape spell game. Plain scripts (recog.js, spells.js, app.js), canvas 2D, MediaPipe Hands loaded at runtime for the camera.
- Test: open index.html, choose "Use mouse or finger", draw a heart, or tap any spell in the book.
- Not tested with a real camera yet.
- Spellbook overlay added (animated shapes, how-to). Writing now uses a pointing finger instead of a pinch. Casting adds a shockwave, a name banner, aurora glow and rising motes. Test: tap Spellbook, tap a page, or draw a circle with the mouse. Real camera not tested.
- Hand tracking made steadier: adaptive smoothing (calm when slow, no lag when fast), glow sits just past the fingertip, pointing detection uses hand size and is more forgiving once you are writing, short tracking drops (0.5 s) no longer cut your stroke, fast moves are filled in so shapes stay smooth. Mouse test only; real camera not tested.
