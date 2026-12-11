---
name: SIP
description: A cyanotype blueprint sheet where the player drafts an isometric view from three orthographic views.
colors:
  blue-900: "#062641"
  blue-800: "#09304f"
  blue-700: "#0b385f"
  blue-600: "#114672"
  titleblock-wash: "rgba(9, 40, 82, 0.9)"
  ink: "#f3f7ff"
  ink-2: "rgba(243, 247, 255, 0.78)"
  ink-label: "rgba(243, 247, 255, 0.72)"
  ink-3: "rgba(243, 247, 255, 0.5)"
  ink-ghost: "rgba(243, 247, 255, 0.11)"
  face-top: "rgba(243, 247, 255, 0.5)"
  face-front: "rgba(243, 247, 255, 0.3)"
  face-right: "rgba(243, 247, 255, 0.16)"
typography:
  display:
    fontFamily: "'Gowun Dodum', 'Gothic A1', sans-serif"
    fontSize: "clamp(30px, 2.6vw, 46px)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "'Gowun Dodum', 'Gothic A1', sans-serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: 1.15
  stamp:
    fontFamily: "'Gowun Dodum', 'Gothic A1', sans-serif"
    fontSize: "clamp(30px, 3.2vw, 46px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.12em"
  guide-title:
    fontFamily: "'Gowun Dodum', 'Gothic A1', sans-serif"
    fontSize: "32px"
    fontWeight: 400
    lineHeight: 1.1
  seal:
    fontFamily: "'Gowun Dodum', 'Gothic A1', sans-serif"
    fontSize: "23px"
    fontWeight: 400
    letterSpacing: "0.08em"
  title:
    fontFamily: "'Gowun Dodum', 'Gothic A1', sans-serif"
    fontSize: "15px"
    fontWeight: 400
  caption:
    fontFamily: "'Gowun Dodum', 'Gothic A1', sans-serif"
    fontSize: "13px"
    fontWeight: 400
  body:
    fontFamily: "'Gothic A1', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  notes:
    fontFamily: "'Gothic A1', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  value:
    fontFamily: "'Gothic A1', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
    fontSize: "14px"
    fontWeight: 700
    letterSpacing: "0.01em"
  action:
    fontFamily: "'Gothic A1', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
    fontSize: "18px"
    fontWeight: 700
    letterSpacing: "0.12em"
  tool:
    fontFamily: "'Gothic A1', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
    fontSize: "12px"
    fontWeight: 500
  label:
    fontFamily: "'Gothic A1', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.04em"
rounded:
  square: "0px"
  hover-wash: "4px"
  stamp: "6px"
  round: "50%"
  pill: "999px"
spacing:
  gap: "clamp(16px, 2vw, 28px)"
  cell: "16px"
  sheet-margin: "34px"
components:
  button-seal:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.blue-800}"
    typography: "{typography.seal}"
    rounded: "{rounded.round}"
    size: "84px"
  button-seal-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.ink-label}"
  button-tool:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.hover-wash}"
    size: "38px"
  button-tool-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.blue-800}"
  button-guide:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.blue-800}"
    typography: "{typography.value}"
    rounded: "{rounded.pill}"
    padding: "11px 26px 10px"
  titleblock:
    backgroundColor: "{colors.titleblock-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    width: "360px"
  stamp:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
    padding: "10px 18px 8px"
---

# Design System: SIP

## Overview

**Creative North Star: "The Cyanotype Sheet"**

Every screen is one blueprint sheet lying on a drafting table. The ground is a mottled Prussian blue print, and everything on it is white ink: frame lines, lettering, the player's strokes, and the translucent face tints of solids. Controls are not app chrome. They are the parts of a drawing sheet: a bordered frame with zone ticks, a title block (표제란) that doubles as the control panel, a round 결재 seal as the submit button, and a rubber stamp as the verdict. The drafting notes (주기) open as a sheet-styled popup at start and from an i button in the board's top-left corner.

Density is that of a working drawing: large calm fields of blue, with information packed into ruled cells at the edges. Hierarchy comes from line weight and ink opacity, never from a second hue. The one inversion in the system, solid white ink with blue lettering, marks the active state: the chosen tool and the 확인 button.

Motion reads as drafting: lines are inked on stroke by stroke, faces wash in after the edges, and the stamp lands with a short overshoot.

**Key Characteristics:**
- Monochrome: Prussian blue ground, white ink at graded opacities, no other hue.
- Two line weights carry structure: heavy outlines (2.2px) and fine rules (1px).
- Three face tints (top lightest, front middle, right faintest) shade every solid, in views and on the board alike.
- Square corners everywhere except the stamp.
- Hand-lettered Gowun Dodum for drawing lettering; Gothic A1 for fields and controls.

## Colors

A single cyanotype print: four steps of Prussian blue for the paper, one white ink thinned to different strengths for everything drawn on it.

### Primary
- **White Ink** (`ink`): every heavy line, the frame, visible edges in the views, the player's strokes, primary lettering, and the inverted fill of the active tool and the 확인 button.

### Neutral
- **Prussian Ground** (`blue-700`): the sheet itself, under the diazo grain textures and a radial wash that runs from `blue-600` (upper left) to `blue-800` (edges).
- **Prussian Lift** (`blue-600`): the lighter centre of the radial wash only.
- **Prussian Shadow** (`blue-800`): the outer edge of the wash, and the lettering colour on inverted (white-ink) controls and the text selection.
- **Table Blue** (`blue-900`): the page behind the sheet, visible in the 34px margin around the frame.
- **Title Block Wash** (`titleblock-wash`): the near-opaque panel fill that lets the title block sit over the board without grid lines showing through.
- **Thinned Ink** (`ink-2`): secondary text, figure captions, hidden lines, idle tools.
- **Label Ink** (`ink-label`): the smallest lettering: field labels, zone numerals, the sheet imprint, list markers.
- **Half Ink** (`ink-3`): fine rules only: cell dividers, the outer border, unit ticks, sheet-cell borders.
- **Ghost Ink** (`ink-ghost`): the lattice of every possible edge on the board, and zone dividers.

### Tertiary
- **Face Tints** (`face-top`, `face-front`, `face-right`): the shading law for solids. Top faces take the strongest tint, front the middle, right side the faintest. Views use them at 0.55 opacity under their outlines; the solved solid on the board uses them at full strength. `face-front` doubles as the fill of a completed sheet cell.

### Named Rules
**The One Print Rule.** No hue but Prussian blue and white ink. State, success and failure are expressed by line weight, opacity, inversion and the stamp's shape, never by colour.

**The Half-Ink Is For Lines Rule.** `ink-3` draws rules and ticks; it is never a text colour. The faintest text is `ink-label`.

**The Face Law Rule.** Any solid, in any view, is shaded top > front > right using the three face tints and nothing else.

## Typography

**Display Font:** Gowun Dodum (with Gothic A1, sans-serif)
**Body Font:** Gothic A1 (with Apple SD Gothic Neo, Malgun Gothic, sans-serif)

**Character:** Gowun Dodum is the single-stroke template lettering of the drawing itself: headings, sheet names, view captions, zone numerals, the stamp. Gothic A1 is the printed form text of the title block: notes, field values, tool labels and the 확인 command. Body numerals are tabular, and Korean text uses `word-break: keep-all`.

### Hierarchy
- **Display** (400, clamp(38px, 3.4vw, 58px), 1, tracking 0.06em): the sheet title SIP, top-left of the views panel, on one line; 30px on narrow screens. Directly under it, the English title ISOMETRIC DRAFTING ROOM in 14px Gowun Dodum uppercase at 0.1em tracking, `ink-2`; then a 14px `ink-2` lede with the instruction.
- **Headline** (400, 22px, 1.15): the sheet name in the title block.
- **Stamp** (400, clamp(30px, 3.2vw, 46px), 1, 0.12em): 승인 and 반려 only.
- **Title** (400, 15px): sheet-cell numerals and list markers; the board's leader note uses this face at 19px.
- **Caption** (400, 13px): view captions.
- **Body** (400, 15px, 1.5): base text.
- **Notes** (400, 12px, 1.5): the line legend. The 주기 list sits bottom-left under a fine rule, at 13px/1.6 under a 15px display-face heading.
- **Value** (700, 14px, 0.01em): title-block field values.
- **Action** (700, 18px, 0.12em): the 확인 button.
- **Tool** (500, 12px): tool labels beside their icons (stacked under them on narrow screens).
- **Label** (400, 11px, 0.04em): title-block field names and the stamp's subline.

### Named Rules
**The Two Hands Rule.** Gowun Dodum is what the drafter letters onto the drawing; Gothic A1 is what was printed on the form. Bold exists only in Gothic A1, for values and the 확인 command.

## Layout

A sheet with a 34px margin (22px right on narrow screens) holds a heavy-ruled frame. Zone strips run along the top (1 to 8) and left (A to F), 20px deep, inside a fine outer border. Inside the frame, a two-column grid: the views panel at minmax(240px, 23%) on the left, divided by a heavy rule, and the drawing board filling the rest. The title block sits bottom-right, flush with the frame, at up to 430px wide, overlapping the board; the board's lattice is clipped out of the area the title block covers and its origin is centred in the free space above it.

The three views follow third-angle placement: top view above the front view, right view beside the front view. Panel padding is the fluid `gap` token; title-block cells pad 12px horizontally. Views are drawn at up to 60px per unit on desktop.

Below 900px the frame stacks: views, then the board (minmax(300px, 48vh)), then the title block at full width with the same layout and larger touch targets (44×40 tools, 78px seal). Coarse pointers get touch-specific note text in the guide.

## Elevation & Depth

Flat. There are no drop shadows anywhere; the seal's double ring and the guide sheet's inner border are drawn as hard-edged box-shadow rings, which read as ink lines. Depth is drawing depth: line weight separates outline from detail, ink opacity separates primary from secondary, and the three face tints model the solids. The title block's near-opaque wash is the only layering, and it reads as a panel printed on the sheet, not as a floating card.

### Named Rules
**The Weight Not Shadow Rule.** Separate things with a heavier rule or a fainter ink, never with a drop shadow or blur.

## Shapes

Rectilinear. Frames, cells, buttons, sheet cells and view outlines are square-cornered. The line language has two weights (`--line-1` 2.2px heavy, `--line-2` 1px fine) plus 1.4px dashed for hidden lines. Visible edges in the views use square caps; strokes on the board use round caps and terminate in round end dots. Round objects are reserved for seal-like things: the rubber stamp (6px, 3px double border), the 결재 seal button and the i button (circles), the numbered guide markers, and the pill-shaped 작도 시작 button. Tool and key cells use the 4px hover-wash radius. Unit ticks sit outside each view (5px, below and left), never inside the shape.

### Named Rules
**The Two Weights Rule.** Outlines and frames are heavy (2.2px); dividers, borders and ticks are fine (1px). Do not introduce a third structural weight.

## Components

### Buttons
- **결재 seal (primary):** an 84px white-ink disc with a fine inner ring in `blue-800` and an outer ring offset 4px, tilted -6deg like a hand-pressed seal. Seal type 결재 over an 11px Gothic A1 700 SUBMIT caption. Hover straightens and scales to 1.04; active presses to 0.95 on #dbe6fa. Disabled (nothing drawn) drops the fill, with an `ink-3` outer ring and a dashed inner ring. After approval it reads 다음 / NEXT → upright; on the last sheet, 완료.
- **Tools:** icon-only 38×34 cells (19px stroked icons, 1.6 stroke, round joins), pen and eraser, a fine vertical divider, then undo and clear. Names and shortcuts live in tooltips and the guide. Hover: full ink over a 10% wash. The selected tool inverts to white ink. Disabled fades to 0.3.
- **Arrows:** 26px round chevron buttons beside the sheet name; there is no round counter or progress display.
- **i button:** a 34px fine-ringed circle in the board's top-left corner; it inverts on hover and reopens the guide.
- **Focus:** a 2px dashed white-ink outline at 3px offset, everywhere. The board uses a dashed `ink-3` outline inset 10px.

### Title block (표제란)
360px wide, heavy rules on its top and left edges. Left column: 도면명 label, the sheet name (Headline 24px), and a meta line (3각법 · NTS · 상태) with dot separators, the state in bold ink; prev/next arrows sit top-right of it. Under a fine rule, the icon tool row. Right column: the 결재 seal spanning both rows.

### Guide (작도 안내)
A modal dialog styled as a small sheet: heavy white border with a fine inner border inset 8px, a 주기 · NOTES kicker, a 32px Gowun Dodum title, five numbered notes (circled numerals, bold lead phrase in ink, rest in `ink-2`), a two-column key legend of the tool icons with `kbd` shortcuts, and a pill 작도 시작 button. It rises 14px into place over 0.42s; the backdrop dims the sheet. Opens on load, closes by button, Esc or backdrop click.

### Views panel
Under the title, a section rule (투상도 left in 13px Gowun Dodum, ORTHOGRAPHIC VIEWS right in 11px tracked caps) opens the drawing area. The views sit on the plain sheet with no drafting-paper grid behind them. A 14px grid used to sit there, but it didn't line up with the views' unit cells and showed through the translucent faces, and players mixed it up with the drawing lines; the unit ticks under each view carry the scale instead. The views are tied together by projection lines: fine 0.8px `ink-3` dotted lines from the top view down to the front view and from the front view across to the right view, plus a 45° dash-dot miter line carrying depth between the top and right views. The lines fade in when a sheet loads. Captions are bilingual (평면도 TOP, 정면도 FRONT, 우측면도 RIGHT): the top view's caption sits above it so no caption crosses a projection line. The legend adds a third entry, 투상선.

### Clear confirm
The trash tool opens a small popover above the title block (blue-800 fill, heavy white border, a tail pointing at the trash icon): 정말 모두 지울까요? in 18px display type, a 12px note that undo can restore it, and pill 취소 / 모두 지우기 buttons. Esc, 취소 or a click outside closes it.

### Sheet turn
After 승인 the sheet advances by itself once the trace and stamp have finished, plus a 1.4s hold. A ring around the seal fills over that wait. The board, views and sheet name blur slightly and slide 18px left over 0.3s, then the next sheet slides in from 22px right over 0.55s. The arrows and the seal skip the wait; reduced motion swaps instantly.

### Maker's mark (GB INDUSTRIES)
The publisher's mark sits where a drawing's maker would: in the bottom sheet margin, between the outer border and the frame, as the hand-drawn GB monogram (a white-ink mask of assets/gb-logo.png, 10×14px) followed by GB INDUSTRIES in 11px Gothic A1 700 at 0.16em tracking and · THIRD ANGLE PROJECTION in `ink-label`. The guide repeats it top-right behind a fine divider (40px monogram, 도면 발행처), the 승인 stamp's subline reads APPROVED · GB INDUSTRIES, and the GB monogram does not appear in the browser tab. It never enters the board, views or title block.

### Stamp (승인 / 반려)
A rubber stamp landing top-right of the board, rotated -8deg: Stamp type in white ink inside a 3px double border, with an 11px Gothic A1 subline. It scales in from 1.6x over 0.4s on cubic-bezier(0.16, 1, 0.3, 1). Rejection (반려) is the same stamp in `ink-2` with a single 2px border and a diagonal strike, so right and wrong differ in shape, not colour; the board shakes horizontally (0.36s) with it.

### Orthographic views
Each view is drawn at the board's unit: face-tint silhouette at 0.55 opacity, heavy square-capped visible edges, 1.4px dashed hidden lines in `ink-2`, and unit ticks outside. A Title-type caption sits below each. A legend under the views shows one heavy line (보이는 선) and one dashed line (숨은 선). The third-angle projection symbol sits beside the heading, stroked at 1.4 with dash-dot centre lines.

### Iso board
- **Lattice:** every drawable unit edge as a 1px `ink-ghost` line, with grid dots at 42% ink. Dots size off the cell (radius max(1.6px, 4.5% of cell)); the dot nearest the pointer grows (max(3.5px, 11% of cell)) and turns full ink. Stroke end dots are max(2.4px, 7.5% of cell).
- **Strokes:** one held drag is one continuous stroke: each lattice dot the pointer reaches is fixed, and the line can turn there along any of the three axes without lifting; the whole stroke is one undo step. 3px white ink, round caps. The drag preview is the same stroke dotted (2 7); erase preview is a broad 12px stroke at 35% ink.
- **Solve reveal:** the answer is re-inked edge by edge from top to bottom, 0.16s per edge staggered 0.07s, with silhouette outline edges at 3.4px and interior edges at 1.8px; then the faces wash in with the three tints over 0.7s. End dots are dropped from the inked drawing.
- **Tutorial leader:** on the first sheet only, a looping demo stroke from a start dot, with a fine leader line to a 19px Gowun Dodum note and a 13px Gothic A1 subline.

## Do's and Don'ts

### Do:
- **Do** draw every new element in white ink on the Prussian ground, choosing opacity by role: `ink` primary, `ink-2` secondary, `ink-label` smallest text, `ink-3` rules, `ink-ghost` lattice.
- **Do** use the two line weights (2.2px and 1px) for structure, and the dashed 1.4px line only for hidden edges and focus.
- **Do** shade solids top > front > right with `face-top`, `face-front`, `face-right`.
- **Do** keep controls inside the title block; tools stay icon-only with tooltips.
- **Do** signal the active or primary control by inversion (white-ink fill, `blue-800` lettering).
- **Do** keep right and wrong distinguishable without colour: double border versus strike-through, 승인 versus 반려.
- **Do** honour `prefers-reduced-motion`: reveals render finished and the tutorial demo stays drawn.

### Don't:
- **Don't** introduce any hue other than Prussian blue and white ink, including red for errors or green for success.
- **Don't** use soft drop shadows, blur or glows for depth.
- **Don't** round frames or panels; roundness belongs to seals, stamps and the pill guide button only.
- **Don't** set text in `ink-3`; it is a line colour.
- **Don't** draw grid lines or ticks inside the silhouette of a view; unit ticks sit outside.

## Sound

Every effect is synthesised with Web Audio in `sound.js` (`window.Sfx`). The game ships no audio files. Sounds stay short and dry, like a drafting room:

- **Pen:** a real pencil recording, `assets/pencil-loop.mp3`. It was made from the user-supplied `freesound_community-pencil-29272.mp3` by removing the silent gaps, crossfading the end into the start to get an 18 s seamless loop, and loudness-normalising to −20 LUFS. Each stroke starts at a random point in the loop. The sound is only heard while the pointer moves, and its gain and playback rate rise a little with drag speed.
- **Eraser:** the same recording played at rate 0.62 through a 2.4 kHz low-pass, so it sounds like rubbing.
- **Undo:** a short falling blip.
- **Clear all:** a long sweep.
- **Tool switch:** a click.
- **Sheet turn:** a paper swish.
- **Approve:** light ticks during the trace, then a stamp thud with a two-note chime, timed to the moment the stamp lands. The last level adds a rising arpeggio.
- **Reject:** a dull thud and two falling notes.

The speaker button next to the i button turns sound on and off. The choice is saved in `localStorage` under the key `iso-sound`.

## Drawing index (도면 목록)

The drawing index is a `dialog.guide.levels` that reuses the guide sheet. It opens from the grid button at the top left of the board (the round buttons are i, index and sound, 42px apart) or with the `L` key.

- **Grid:** 6 columns, or 3 at ≤900px.
- **Card:** No.NN at top left, a 승인 tag when solved, a 4:3 thumbnail, and the name below.
- **Solved thumbnail:** the answer's isometric view, drawn with the board's face tints and outline weights.
- **Unsolved thumbnail:** a dotted blank sheet labelled 미작성, with the name shown as "? ? ?".
- **Current sheet:** a double ink border.
- **Navigation:** clicking a card closes the index and turns to that sheet.

On small screens the approval stamp sits 68px from the top of the board so it clears the three buttons.

## Phones

- **Landscape** (`orientation: landscape` and `max-height: 520px`): the layout becomes one row of three columns, [views 27% | board | titleblock 128px].
  - The zone ticks, the outer border and the maker line are hidden, the lede is hidden, and the English captions are dropped.
  - The titleblock becomes a vertical strip: the name and arrows, then a 2×2 tool grid, then the seal at the bottom.
  - The clear-confirm popover opens to the left of the strip.
  - Dialogs widen, and they scroll if they are taller than the screen.
- **Portrait on a touch phone** (`orientation: portrait`, `max-width: 600px`, `pointer: coarse`): a full-screen `.rotate-hint` asks the player to turn the phone. A small phone icon in it turns 90°.
  - Where `screen.orientation.lock` exists (Android Chrome), a button enters fullscreen and locks the screen to landscape.
  - "세로로 계속하기" dismisses the hint for the session (`sessionStorage` key `sip-portrait-ok`) and falls back to the stacked portrait layout.
  - While the hint is up, the guide dialog waits.
- **Board scale:** the board cell is sized so the tallest levels (4 high, ±7 rows) fit.
- **Visible height:** layout heights use `--app-h`, which an inline head script sets from `window.innerHeight` on resize and orientation change, not `100vh`. In-app browsers such as KakaoTalk's leave their own top and bottom bars out of `100vh`, so a `100vh` page gets cut off there. The viewport meta uses `viewport-fit=cover`, and the landscape sheet pads to `env(safe-area-inset-*)` so the notch and home bar don't cover anything.
- **Rotate hint per environment:**
  - **Other in-app browsers** (Instagram, Facebook, Threads, LINE, the NAVER and Daum apps, Everytime, X, generic Android `wv`): the button opens the page in Safari (`x-safari-https://…`, iOS 17+) or Chrome (`intent://…;package=com.android.chrome`). If the button does nothing, the hint also points to the app's ··· menu → '외부 브라우저에서 열기'.
  - **KakaoTalk in-app browser** (UA contains `KAKAOTALK`): this browser cannot rotate, at least on iPhone. The hint shows a '사파리로 열기' button (on Android, '기본 브라우저로 열기') that goes to `kakaotalk://web/openExternal?url=…`.
  - **iPhone Safari:** no fullscreen button. A tip says to turn off the orientation lock in Control Center.
  - **Android browsers:** the '가로 전체 화면' button.

## App icon

The tab icon and app icon show a white isometric box (1.25 × 0.85 × 0.9 cells) on a Prussian-blue rounded square. It is drawn with 4.2/64 round-capped lines and a 20% white top face. One edge, the top back edge, is left out: the box is a drawing waiting for its last line. Files: assets/favicon.svg, favicon.png (32), apple-touch-icon.png (180), icon-512.png.
- **Board scale per sheet:** the cell size is picked per sheet so the dots always cover at least ±5 columns and ±8 rows (inset 0.45 cell). Bigger solids (from No.41: 5×5, 6×4, up to 4 high) need ⌈(X+Y)/2⌉+1 columns and ⌈(X+Y+2Z)/2⌉+1 rows, and the cell shrinks to fit them. The lattice is rebuilt only when that requirement changes.
- **Wide views column:** when a sheet is 8 or more cells across (X+Y ≥ 8), the frame gets `.views-wide`, which widens the views column from 23% to 31% (min 300px) on desktop, or from 27% to 34% in phone landscape, so the three views don't shrink to tiny cells. The stacked portrait layout is unchanged. The board lattice is rebuilt when this class flips.
