# Work Hours & Pay Atlas

An interactive scatter plot of 65 weekly work hours and annual pre-tax pay comparisons across countries, regions, occupations, and job levels in 2025. Pay is expressed in purchasing power parity dollars (PPP dollars). Open Methods & sources in the atlas for data sources, estimates, and reference lines.

[Open the atlas](https://workpay.dexmage.com/) · [English](https://workpay.dexmage.com/en/) · [简体中文](https://workpay.dexmage.com/zh/)

## Run locally

The build requires Python 3.8 or later and has no frontend dependencies.

```sh
python3 build.py --site
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

Open [the local atlas](http://127.0.0.1:8794/). Run `python3 build.py` to generate `work-hours-explorer.html`, which you can open in a browser without a network connection.

## Publish

Cloudflare Pages builds the GitHub `main` branch with `python3 build.py --site` and serves `public/`. Each language entry inlines its application code, styles, and data. The root follows the saved language preference or browser language. Use `/en/` or `/zh/` to share an explicit language and its matching social preview.

App code lives in `src/`. Put icon and share-image source files in `branding/`. The build fingerprints these files and the two install manifests so updates get new URLs. Keep previously published assets available for older pages.

The five legacy JavaScript and CSS URLs remain available for cached pages. The recovery entry loads the same app as the home page. Unknown paths return 404.
