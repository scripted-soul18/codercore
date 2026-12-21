# GSoC StackMatch — Google Summer of Code Organization Finder

Find open-source organizations you can contribute to in **Google Summer of Code** based on your skills and tech stack, filtered to organizations with consistent consecutive participation across **2016–2026**.

## Features

- **Skill & Tech Stack Matching**: Enter programming languages, frameworks, and tools with autocomplete and alias resolution (e.g. `ts` → `typescript`, `py` → `python`, `cpp` → `c++`).
- **Consecutive GSoC Streak Filter**: Filter to organizations that have participated consistently for **3+**, **5+**, or **all 11 consecutive years (2016–2026)**.
- **Historical Participation & Past Projects**: Inspect year-by-year project counts (`2016–2026`), ideas pages, contributor guides, and past accepted projects for every organization.
- **Pre-indexed Local Dataset**: Uses curated data from [gsocorganizations.dev](https://www.gsocorganizations.dev/) (`public/data/`), with a sync script to refresh anytime.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Refresh GSoC dataset from `api.gsocorganizations.dev`:

```bash
npm run sync-data
```

## Deploy on Netlify

This repository includes [`netlify.toml`](./netlify.toml), which configures Netlify automatically:

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **SPA redirect**: `/*` → `/index.html` (`200`)

1. Push this repo to GitHub.
2. In **Netlify**, click **Add new site → Import an existing project** and select this repository.
3. Netlify reads `netlify.toml` automatically — click **Deploy site**.

## Deploy on AWS

- **AWS Amplify**: Connect this repository in the Amplify Console (`npm run build`, output directory `dist`).
- **Amazon S3 + CloudFront**: Run `npm run build` and sync `dist/` to an S3 bucket fronted by CloudFront (`index.html` as default root object).
