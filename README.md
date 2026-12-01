# Work Hours & Pay Atlas

An interactive scatter plot of weekly work hours and annual pre-tax pay across countries, regions, occupations, and job levels. Pay is expressed in purchasing power parity dollars (PPP dollars). Open Methods & sources in the atlas for data sources, estimates, and reference lines.

[Open the atlas](https://workpay.dexmage.com/) · [English](https://workpay.dexmage.com/en/) · [简体中文](https://workpay.dexmage.com/zh/)

## Data and contributions

- [Dataset](data/atlas.json)
- [Data methodology / 数据口径与研究规范](docs/data-methodology.md)
- [Contribution guide / 贡献数据](CONTRIBUTING.md)
- [Pull request template / PR 模板](.github/pull_request_template.md)

## Run locally

The build requires Python 3.8 or later and has no frontend dependencies.

```sh
python3 build.py --check-data
python3 build.py --site
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

Open [the local atlas](http://127.0.0.1:8794/). Run `python3 build.py` to generate `work-hours-explorer.html`, which you can open in a browser without a network connection.

## Publish

Cloudflare Pages builds the GitHub `main` branch with `python3 build.py --site` and serves `public/`. Each language entry inlines its application code, styles, and data. The root follows the saved language preference or browser language. Use `/en/` or `/zh/` to share an explicit language and its matching social preview.

App code lives in `src/`, the dataset in `data/atlas.json`, and icon and share-image sources in `branding/`. The build fingerprints brand assets and install manifests. Keep previously published assets available for older pages.

Share cards use a labeled example view maintained in `branding/`. For a dataset update, the build updates the chart in the website and offline HTML. The example artwork is refreshed when maintainers choose a new example.

The five legacy JavaScript and CSS URLs remain available for cached pages. The recovery entry loads the same app as the home page. Unknown paths return 404.
