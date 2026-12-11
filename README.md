# SIP — Sketch Isometric Puzzles

A web puzzle game where you read three orthographic views (top, front and right side) and draw the matching **isometric drawing** of the solid on an isometric dot grid.
It is styled as a blueprint sheet, so playing feels like drafting by hand.

**Play:** https://gb-industry.github.io/SIP/

![SIP gameplay](assets/screenshot.png)

## How to play

1. Look at the three views on the left (third-angle projection) and picture the solid.
2. On the board, press on a dot and drag to draw lines. Keep holding to change direction at any dot and continue the stroke.
3. Draw only the visible edges. Hidden lines are left out.
4. Press the **결재 (Submit)** stamp to check your drawing. If it is right, it gets an approval stamp and you move on to the next sheet. If not, it is rejected.

| Tool | Shortcut |
|---|---|
| Draw | `P` |
| Erase | `E` (or right-click / Shift+drag) |
| Undo | `Ctrl+Z` |

There are 50 sheets, from a single bar up to 5×5 cathedrals. On the larger sheets the board's grid gets finer so the whole drawing fits. The buttons at the top left of the board open the guide (`i`) and the drawing index (`L`), and turn sound effects on or off.
The drawing index collects the isometric drawings of the sheets you have solved, and sheets you haven't solved stay blank. Your progress is saved in the browser, so you can pick up where you left off.
On a phone, landscape is recommended. If you hold the phone upright, the game asks you to rotate it.

The game's interface text is in Korean.

## Files

| File | Contents |
|---|---|
| `index.html` | Page structure |
| `style.css` | Blueprint styling |
| `geometry.js` | Isometric grid coordinates, computing the views and the answer lines, and grading |
| `puzzles.js` | Data for the 50 sheets (height maps) |
| `game.js` | Input, drawing, grading, sheet navigation, the drawing index and saved progress |
| `sound.js` | Sound effects (Web Audio synthesis plus a pencil recording) |
| `DESIGN.md`, `PRODUCT.md` | Design system and product notes |

© GB INDUSTRIES
