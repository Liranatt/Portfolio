# Liran Attar Portfolio Structure

Welcome to my developer portfolio! This repository is organized as a multi-project showcase, hosted on GitHub Pages at [liranattar.dev](https://liranattar.dev).

## Structure

```
/                # Landing page (index.html): projects on one side, my sites on the other
|-- assets/      # Shared style (site.css, and study.css for the two research pages), strip.js for the NBA study, images
|-- nba/         # "Who opened the shot?": three real plays, the charts and the players of the NBA study
|-- polymarket/  # "Cliques, not networks": the contract graph and the results of the graph-network study
|-- trading/     # Information-Diffusion-Lag case study and strategy report (paused since December 2026)
|-- gps/         # Visual GPS Localization project (all original files)
|-- garmin/      # Garmin Health Intelligence archive, February-March 2026 (reads its data from a Heroku service)
|-- CNAME        # Custom domain for GitHub Pages
```

### Details
- Plain HTML, CSS and JavaScript, no build step. To look at it locally: `python -m http.server` in this folder.
- The sites on the right (Health, Money, Study) are private and run on my home server, not from this repository.
  The landing page only reads a cookie that says whether this device is signed in (`la_in`), and it holds no secret.
- `nba/data.js` and `polymarket/data.js` hold only the numbers that the pages draw. The code of the NBA study is in
  [beyond-gravity](https://github.com/Liranatt/beyond-gravity).
- `assets/grains.jpg` is an output of [GrainLens](https://github.com/Liranatt/GrainLens). The micrograph is from the UHCS dataset.

## Notes
- Do **not** delete or move the `.git` or `CNAME` files from the root.

---

Feel free to explore the projects and reach out via the links on the main page!
