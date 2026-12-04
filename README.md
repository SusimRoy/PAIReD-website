# PAIReD and HyperReID project page

A plain static website (HTML, CSS, JavaScript). No build step.

## Put it on github.io
1. On GitHub, make a public repository, for example `PAIReD`.
2. In this folder:

       git init -b main
       git add .
       git commit -m "Project page"
       git remote add origin https://github.com/<your-username>/PAIReD.git
       git push -u origin main

3. On GitHub: Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. After a minute the page is at `https://<your-username>.github.io/PAIReD/`.

## Look at it on your computer
    python3 -m http.server 8000      # then open http://localhost:8000

## Where things are
- Text: `index.html`
- Result numbers, copied from the paper tables: `static/js/results.js`
- Videos and images: `static/video`, `static/img`
- Model outputs: `static/data/model.js`
- `tools/` rebuilds the videos and model outputs. It holds local paths, so git ignores it.
