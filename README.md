# PRISMA Lab — University of Sheffield

[PRISMA Lab](https://sheffield-prisma.github.io/) studies computer vision and machine learning for Earth observation at the School of Computer Science. The site is static Astro 5 with Tailwind CSS and Pagefind.

## Local development

Use Node.js 22.12.0 or later and npm. CI uses Node 22.

```sh
npm ci
npm run dev
```

The development command imports citations before starting Astro. After editing the bibliography, run `npm run import-bibtex` again or restart the server.

## Content

The [Team page](https://sheffield-prisma.github.io/team/) uses the four groups in `src/config.ts`. Set `order` in each member file to control the order within a group. Astro generates a static redirect from `/people/` for existing bookmarks. Use `/team/` for new links.

- Edit the headline and subtitle in `src/config.ts` and the introduction in `src/pages/index.astro`. The original Scholar-Lite image is `src/assets/hero-real.jpg`.
- Edit `src/content/topics.json` in display order. Each entry needs a unique lowercase hyphenated ID, title, description and objective. A topic automatically gets a card, route, filter and sitemap entry. Give each topic at least one publication. When renaming IDs, also change the corresponding BibTeX topics.
- Edit `src/content/funding.json` to change the title, funder, period or investigator role shown on Research. Update the postal address in `src/pages/contact.astro`.
- For each new person, copy `src/content/team/santos.md` to a uniquely named Markdown file in the same directory. Replace the details and set `group` to `Research Staff`, `PhD Students` or `Collaborators`. Put the precise position in `role`. Research associates, assistants and postdoctoral researchers all use Research Staff. Only populated groups appear.
- Optional person fields are `department`, `institution`, `email`, `website` (official Sheffield staff profile), `googleScholar` (verified personal citations URL), and `avatar` (relative image path such as `../../assets/portrait.jpg`). Missing photos show initials. The Contact page uses the PI email and profile from `santos.md`.

## Publications

The [Sheffield profile](https://sheffield.ac.uk/cs/people/academic/jefersson-alex-dos-santos) lists the PI's work with collaborators across institutions. Initial records use Crossref metadata and print years where available.

Edit only `citations.bib`. Follow the existing article and conference records. Use a unique lowercase hyphenated citation key, title, authors separated by `and`, journal or booktitle, four-digit year, bare DOI and a comma-separated list of topic IDs. For example, the ORDER paper uses `topics = {open-world-learning, uav-agriculture}`. A single record appears under both topics. Set `featured = {true}` for homepage selection. The three newest featured records appear.

Add verified HTTPS URLs in `code`, `dataset`, `model`, `project`, `demo` or `pdf` fields using braces. Only use a direct PDF for `pdf`. The importer creates the paper link from the DOI. Omit unknown links. The generated Markdown directory `src/content/publications/` is replaced on import. Never edit it manually.

## Validation and deployment

```sh
npm test
npm run import-bibtex
npm run lint
npm run build
npm run build
node --test tests/team.test.mjs
npm run preview
```

The importer checks unique IDs and DOIs, required fields, topic membership and coverage. Each build imports again and indexes the static output with Pagefind.

In GitHub Settings → Pages → Build and deployment, select GitHub Actions. Push to main or run Deploy PRISMA Lab manually under Actions. The workflow uses the npm lockfile and publishes dist at the domain root after a successful build. Keep generated output out of Git.

Based on [Scholar-Lite](https://github.com/fjd2004711/scholar-lite), copyright 2024 Scholar-Lite Team, under the [MIT license](LICENSE).
