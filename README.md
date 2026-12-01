# Work Hours & Pay Atlas

[简体中文](README.zh-CN.md)

Explore weekly work hours and annual pre-tax pay across countries, regions, occupations, and job levels. The interactive scatter plot expresses pay in purchasing power parity (PPP) dollars.

[Open the atlas in English](https://workpay.dexmage.com/en/) · [简体中文](https://workpay.dexmage.com/zh/)

## Explore the atlas

- Search for a place or job or filter by region and job group. Select a point on the chart or in the results to see its values and available sensitivity ranges.
- Use **Compare** to put two points side by side and see the difference in weekly hours and annual pay.
- Switch between the full chart and the country close-up, pan or zoom the plot, and set point labels and model ranges in the chart display menu.
- The toolbar adapts to narrower screens and keeps view controls, display options, language, sources, GitHub, and contribution help accessible. Open **Methods & sources** for the axis definitions and the fixed reference sample. [Data methodology](docs/data-methodology.md)

## Add or correct a data point

Open **How to add data points** from the toolbar for steps you can follow in the atlas or hand to an agent.

- **By hand.** Find reproducible evidence for both axes, edit the dataset, check the atlas in both languages, and open a pull request. [Contribution guide](CONTRIBUTING.md#edit-manually) · [Dataset](data/atlas.json) · [Pull request template](.github/pull_request_template.md)
- **With an agent.** Use the open Agent Skill in your preferred tool, or give the line below to an agent that can research sources, edit files, and work with GitHub. Replace the placeholder with the point you want researched. [Agent Skill](skills/add-atlas-data/SKILL.md) · [Agent workflow](CONTRIBUTING.md#use-an-agent)

```text
Read and follow https://raw.githubusercontent.com/dexteryy/work-hours-atlas/main/skills/add-atlas-data/SKILL.md to add or update <country, region, occupation, or job level> in dexteryy/work-hours-atlas. Research both axes, check comparability against the atlas methodology, and convert supported values to the dataset format. If the evidence meets the skill's criteria, prepare and validate the change, then open a pull request to upstream main if GitHub permissions allow. Report any gaps that prevent a pull request.
```

## Run locally

The build requires Python 3.8 or later and has no frontend dependencies.

```sh
python3 build.py --check-data
python3 build.py --site
python3 build.py
python3 -m unittest discover -s tests
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

Open the local site in [English](http://127.0.0.1:8794/en/) or [Simplified Chinese](http://127.0.0.1:8794/zh/). Open `work-hours-explorer.html` directly in your browser to use the atlas offline.

The app code lives in [`src/`](src/), the dataset in [`data/atlas.json`](data/atlas.json), and the visual assets in [`branding/`](branding/).
