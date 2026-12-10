3D INTERACTIVE PORTFOLIO — SOURCE NOTES

REFERENCE DIRECTION
- The page uses one persistent, full-viewport Three.js canvas behind the HTML sections.
- Scroll progress drives the chess piece, camera, orbit rings, satellites, and particle field across all seven sections.
- Pointer movement adds a subtle parallax response.
- The page structure remains the original seven sections.

FILES
- index.html: seven sections, navigation, and YouTube placeholders.
- style.css: dark visual system, 12-column desktop grid, responsive layout.
- three-scene.js: Three.js stage, GLB loader, fallback chess piece, scroll animation.
- script.js: section navigation and YouTube URL/ID embedding.

CHESS PIECE MODEL
Place your GLB file here:
  portfolio_landing/assets/chess-piece.glb
The model is centered and scaled automatically. If no GLB is present, a procedural placeholder chess piece is displayed.

YOUTUBE VIDEOS
In index.html, replace the data-video values on the four video placeholders. You can paste either:
- an 11-character YouTube video ID
- a full URL such as https://www.youtube.com/watch?v=XXXXXXXXXXX
- a youtu.be URL
- a YouTube Shorts URL

The three vertical slots belong to Section 02 / Selected Motion. The 16:9 slot belongs to Section 05 / Featured Film. The iframe is created automatically when a valid URL or ID is supplied.

RUN
Use a local development server (not file://) because Three.js modules and GLB loading require HTTP. For example, in this folder run: npx serve .

DESIGN SYSTEM
- Desktop page margin: 60px
- Grid: 12 columns / 20px gutter
- Tablet: 6-column adaptation
- Mobile: single-column content where needed
- Dark background with cool metallic highlights

NOTE
The source has been updated but not verified in a live browser session. The actual chess GLB is not included because it has not been uploaded in this turn.
