# Marjorie Orenia — Personal Portfolio

Complete static website for GitHub Pages. Plain HTML, CSS, and JavaScript; no npm install or build step is required.

## Project files

- `index.html` — page content, including the exact About Me paragraph.
- `style.css` — responsive layout, colours, portrait styling, and animations.
- `script.js` — animated background, carousel, expandable details, tooltips, navigation, and motion controls.
- `assets/` — original portrait, cutout mask, résumé PDF, icons, local Inter fonts, and the font licence.
- `.nojekyll` — lets GitHub Pages serve the static files directly.
- `.vscode/tasks.json` — local preview task for VS Code.
- `Marjorie-Orenia.code-workspace` — portable VS Code workspace.

## Open and preview in VS Code

1. Open `Marjorie-Orenia.code-workspace`, or use **File → Open Folder** and select this folder.
2. If VS Code shows **Restricted Mode**, review the project and use **Manage → Workspace Trust** to enable local tasks for this folder.
3. Choose **Terminal → Run Task → Preview website**.
4. Open [http://127.0.0.1:5500](http://127.0.0.1:5500) in your browser.
5. Refresh the browser after saving changes. Stop the preview with **Terminal → Terminate Task**.

The preview task uses Python 3, which is already available on this Mac. You can also run this in the integrated terminal:

```sh
python3 -m http.server 5500 --bind 127.0.0.1
```

The local server is only for previewing. GitHub Pages hosts the website without Python.

## Publish your code to GitHub

This working folder already has an empty local Git repository on the `main` branch. If you extract the ZIP on another computer, open the integrated terminal in the project folder and run `git init -b main` first.

1. Open **Source Control** in VS Code.
2. Stage all project files, enter a commit message such as `Add personal portfolio`, and choose **Commit**.
3. Open the Command Palette and run **Publish to GitHub**.
4. Sign in to your GitHub account if asked, then choose your repository name.
5. Choose a **public repository** if you are using GitHub Free and want free GitHub Pages hosting.

If Git asks for your author name and email, enter your own details before committing.

## Turn on GitHub Pages

In your GitHub repository:

1. Go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select **main** and **/(root)**.
4. Click **Save**.
5. Check the Pages settings for your website's public URL after deployment completes.

`index.html` must stay at the repository root. Upload the contents of this project folder, including `assets/`, rather than putting the whole site inside another nested folder. All site asset paths are relative, so project sites under a repository subpath are supported.

For later updates, edit the files, commit your changes, and use **Sync Changes** or **Push**. GitHub Pages publishes updates from the selected branch.

## Editing guide

- Change the introduction and section text in `index.html`.
- Change colours, spacing, and motion styles in `style.css`.
- Change interactive behaviour in `script.js`.
- The visible portrait uses `assets/marjorie.png`; `assets/portrait-mask.png` provides its cleaned cutout boundary. Keep both files together.
- The résumé download links to `assets/marjorie-orenia-resume.pdf`.

## Documentation

- [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [VS Code source control quickstart](https://code.visualstudio.com/docs/sourcecontrol/quickstart)
- [VS Code tasks](https://code.visualstudio.com/docs/debugtest/tasks)
- The local Inter fonts use the licence included in `assets/Inter-OFL.txt`.
