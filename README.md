# Abhinav Pramod Kshatriya — Interactive 3D Portfolio

A sleek, dark-mode / deep-navy & teal personal portfolio built with **Three.js (WebGL)**, native **CSS Scroll-Driven Animations**, interactive **3D tilt cards**, and zero-build **GitHub Pages** deployment readiness.

## Tech Highlights

- **Three.js 3D Morphing Dust Engine** (`js/three-scene.js` + bundled `js/three.min.js`): Fixed full-screen WebGL cosmic dust system (2,600 glowing particles + 500 ambient depth particles) that continuously swirls and morphs into a distinct 3D pattern for every section you scroll to (Spiral Galaxy → Twin Wave Helix → 3D Matrix Lattice → Fibonacci Sphere → Trefoil Knot → Crystalline Octahedron → Concentric Beacon Rings), with a 2D fallback if WebGL is unavailable.
- **Modern Web Standards**: CSS `animation-timeline: scroll()` and `view()` with `IntersectionObserver` fallbacks, native CSS Scrollspy (`scroll-target-group: auto` + `:target-current`) with JS fallback, and a native `<dialog>` project architecture inspector.
- **Zero-Build Static Architecture**: Pure HTML5, CSS3, and ES Modules with an `<script type="importmap">` for Three.js—ready to host directly on GitHub Pages without npm/webpack build steps.

## Project Structure

```text
.
├── index.html          # Semantic HTML5 portfolio & metadata
├── favicon.svg         # Vector monogram favicon
├── css/
│   └── styles.css      # Deep-navy/teal theme, 3D perspective & scroll animations
├── js/
│   ├── three-scene.js  # Three.js WebGL scroll & pointer reactive 3D scene
│   └── main.js         # Progressive fallbacks, 3D tilt cards, filter & modal logic
├── .nojekyll           # Ensures GitHub Pages serves all static files directly
└── .gitignore
```

## Deploying to GitHub Pages

1. Create a new GitHub repository (e.g., `abhinav-portfolio` or `<your-username>.github.io`).
2. Push this folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
5. Your live portfolio URL will be ready in ~1 minute at `https://<your-username>.github.io/<your-repo>/` (or `https://<your-username>.github.io/`).

> **Tip**: Update the GitHub link in the `<footer>` of `index.html` (`https://github.com/`) to point directly to your GitHub profile URL.

## Local Preview

Because the site uses ES Modules (`<script type="module">`), serve it over HTTP rather than opening `file://`:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
