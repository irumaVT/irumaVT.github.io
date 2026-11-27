# Portfolio setup

**Edit content**
- `index.html`: replace "YOUR NAME", the sample bio, journey entries, toolkit lists and service rows (service text lives in each row's `data-title` / `data-text`). Update the `<title>`, description and `og:` tags.
- `assets/js/main.js`: edit `CONFIG` (email, social URLs; empty URLs stay hidden) and `PROJECTS` (title, category, size, text, image). Filters are built from the categories you use.
- Colors: all in `:root` at the top of `assets/css/styles.css`.

**Add project images**
Put files in `assets/img/` and set `image: 'assets/img/your-file.jpg'` for that project. Without an image, a labeled placeholder shows.

**Remove a section**
Delete its `<section>` in `index.html` and its nav link. The Journey and Toolkit sections are self-contained.

**Contact**
The site uses a `mailto:` link. A form is not included because GitHub Pages has no backend; add one later with a service such as Formspree.

**Publish on GitHub Pages**
Push the `portfolio` folder contents to a repo, then Settings > Pages > Deploy from branch > `main` / root. All paths are relative.
