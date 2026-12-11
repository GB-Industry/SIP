# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: plain HTML/CSS/JavaScript, no framework or build step. The board and the three views are SVG: the drawing is snapped lines on a fixed lattice, so vector output is easy to test (hit-testing, exact edge comparison), sharp at any zoom and easy to style. Static files can be hosted anywhere (e.g. GitHub Pages). Revisit only if the puzzle editor or saved progress needs more structure.

## Users

General web visitors, including people trying it at an exhibition. They arrive with no instructions and have a few spare minutes. Assume they know nothing about orthographic or isometric drawing conventions. The game has to teach them by letting them play.

## Product Purpose

A puzzle game about spatial reasoning. The player sees three orthographic views of a solid (front 정면도, top 평면도, right side 우측면도) and draws the solid's isometric view (등각투상도) themselves on an isometric grid. Success: a first-time visitor understands the task without reading a manual, solves a first puzzle, and wants to try a harder one.

## Positioning

The player builds the 3D reading themselves instead of picking from multiple choice or rotating a ready-made model. They read three flat views and draw the edges by hand. The check is exact, so a correct answer is unambiguous.

## Operating Context

- Played in a desktop or laptop browser at an exhibition or at home. Touch and phone support is not decided yet.
- One puzzle at a time: three views shown, isometric dot grid to draw on, then a check.

## Capabilities and Constraints

- Drawing: the player draws edges between points of an isometric dot grid. Lines snap to grid points along the three isometric axes, so freehand strokes are not possible.
- Judging: the drawn edge set is compared exactly against the answer solid's isometric edges.
- Views shown: front, top, right side, laid out in third-angle projection (3각법), with hidden lines dashed in the views.
- Hidden edges are omitted in the isometric answer: the player draws visible edges only.
- Feedback on a wrong answer is only right/wrong (반려), without showing which edges are off.
- Levels: a hand-authored set of 50 solids of rising difficulty, the first one acting as the tutorial. Each solid is checked to be the only one whose three views match. Every alternative heightmap that keeps the same footprint, the same top-view regions and the same front and side outline heights is enumerated, and all with identical views (hidden lines included) must give the same isometric drawing.
- Progress: solved drawings are saved in the browser (`localStorage`, key `sip-progress`), and the game resumes at the first unsolved one. The 도면 목록 (drawing index, the `L` key) shows the isometric view of each solved level; unsolved levels stay as blank sheets with their names hidden.
- Open decisions, not settled yet:
  - more puzzles or a generator, and difficulty beyond the first 50;
  - scoring, timer or stars;
  - touch/mobile support;

## Brand Commitments

- Name: SIP (Sketch Isometric Puzzles), shown as the large title at the top left of the screen with its expansion beneath. The former working title was 등각 제도실.
- Text language: Korean prose. Technical terms may appear in English where natural; the standard Korean drawing terms (정면도, 평면도, 우측면도, 등각투상도) are used for the views.
- Tone: a fun game, not a textbook exercise.

## Evidence on Hand

None yet: no puzzles, art, playtests or users. Don't invent player counts, testimonials or educational-outcome claims.

## Product Principles

1. Teach by playing: the first puzzle is the tutorial, and rules are shown through interaction rather than text.
2. Correctness is crisp. Snapping and exact judging mean the player never wonders whether an answer "should have counted".
3. The three views are the puzzle. Keep them clearly readable and always visible while drawing.
4. Mistakes are cheap. Undo, erase and retry cost nothing, so experimenting feels safe.

## Accessibility & Inclusion

No product-specific requirement established. Baseline: keyboard-reachable controls, and right/wrong feedback that never relies on color alone.
