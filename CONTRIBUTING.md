# Contribute data

[简体中文](CONTRIBUTING.zh-CN.md)

Add a country, region, occupation, or job level, or correct an existing point. Every contribution follows the same standards for evidence and validation. [Data methodology](docs/data-methodology.md)

<a id="use-an-agent"></a>

## Use an agent

Replace the placeholder and give this line to any agent that can research web sources and edit repository files. In a tool that supports the open Agent Skills format, you can load the skill directory and give the agent the point to research. [Agent Skill](skills/add-atlas-data/SKILL.md)

```text
Read and follow https://raw.githubusercontent.com/dexteryy/work-hours-atlas/main/skills/add-atlas-data/SKILL.md to add or update <country, region, occupation, or job level> in dexteryy/work-hours-atlas. Research both axes, check comparability against the atlas methodology, and convert supported values to the dataset format. If the evidence meets the skill's criteria, prepare and validate the change, then open a pull request to upstream main if GitHub permissions allow. Report any gaps that prevent a pull request.
```

- If the evidence supports both coordinates at the stated level of comparability, the agent prepares the change and runs the checks. With authenticated GitHub access, it pushes a branch to the repository or a fork and opens a pull request to this repository's `main`.
- If either axis lacks sufficient evidence, the agent reports the sources it found and what is missing. A missing or unsupported coordinate leaves the point unchanged.
- If the evidence is sufficient and GitHub access is unavailable, the agent prepares a local change or patch and a pull request description, then reports which GitHub step remains. [Pull request template](.github/pull_request_template.md)

<a id="edit-manually"></a>

## Edit manually

### 1. Start from the current main branch

Fork the repository on GitHub. If you already have a fork, use **Sync fork** to bring it up to date. Clone the fork, then start a branch from its current `main`. If you have write access, you can branch directly in this repository. [GitHub repository](https://github.com/dexteryy/work-hours-atlas)

```sh
git switch main
git pull --ff-only
git switch -c data/update-your-topic
```

### 2. Verify sources and edit the dataset

For each axis, record the primary source link, table or series, observation year, population, and original value and unit. Document how you got to the plotted value so a reviewer can reproduce it. [Research and verification steps](docs/data-methodology.md#adding-points)

- The X axis is weekly work hours. Identify whether the source reports usual hours or actual hours. Dividing annual actual hours by 52 yields average weekly actual hours. Estimating usual hours at the main job requires a separate basis.
- The Y axis is annual pre-tax pay in PPP dollars. Specify the wage or total compensation definition, the annualization or full-time-equivalent calculation where applicable, and the PPP factor and price base year. Cite and explain each proxy and each bound you include.

Keep the ID when updating an existing point. Give new points and groups stable, unique IDs. Use a similar record as a structural example. Provide names in both languages and add short chart labels or common search aliases where helpful. Reuse a group that fits. When creating a group, choose a color distinct from nearby categories. [Dataset](data/atlas.json) · [Worked examples](docs/data-methodology.md#worked-examples)

| What to edit | Dataset fields |
| --- | --- |
| Point names | `points[].name.en` and `points[].name.zh`, with optional `shortName` and `aliases` |
| Point classification | `points[].group` references `groups[].id`. Choose an existing `kind` for the source and population. It determines the marker shape. |
| Groups | `groups[].id`, `family` (`geo` for geography or `job` for occupation), `name.en`, `name.zh`, six-digit hex `color` such as `#4F6C94`, and optional `aliases` |
| Coordinates | `points[].hours` and `points[].pay` in the chart's axis units |
| Sensitivity ranges | `ranges.hours` and `ranges.pay` each store `[low, high]` when that axis has documented bounds |
| Sources and methods | Register sources in `sources`. Reference an applicable `profile` or supply point-specific details in `method`. Verify any inherited sources and years. |

### 3. Validate and preview locally

Use Python 3.8 or later. The site has no frontend dependencies.

```sh
python3 build.py --check-data
python3 build.py --site
python3 build.py
python3 -m unittest discover -s tests
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

In both previews, search for the changed points and check placement, filters, details, and ranges. If you add a point outside the previous axis limits, check that it is visible in the full view. Open `work-hours-explorer.html` directly for the offline preview. [English preview](http://127.0.0.1:8794/en/) · [Simplified Chinese preview](http://127.0.0.1:8794/zh/)

Commit the dataset and any research notes needed to substantiate the change. The build generates the website pages and offline HTML from the repository sources.

### 4. Open a pull request

Stage the dataset and any supporting research notes, review the staged diff, and push your branch.

```sh
git add data/atlas.json
git diff --cached
git commit -m "Update atlas data"
git push -u origin HEAD
```

On GitHub, choose **Compare & pull request** and set the base to `dexteryy/work-hours-atlas:main`. For an edit made in GitHub's web editor, select the new-branch option, choose **Propose changes**, and open a pull request from the comparison page. Use the template to document affected IDs, sources, validation results, and effects on point counts, groups, outliers, comparability, and reference lines. [Pull request template](.github/pull_request_template.md)

The two reference lines use the original 24-country sample listed in `reference.members`. Keep the sample membership for ordinary additions, including OECD countries. If you revise a sample member's hours or pay or intentionally change the membership, mark the change as a reference revision and give the before and after values of both median lines. [Reference sample](docs/data-methodology.md#reference-sample)

GitHub's **Validate data and build** check reruns validation, builds, and tests. First-time contributors may need a maintainer to approve the check run.

#### Examples

For a new English search alias for `SGP`, give the point ID, the new alias, and why it helps. Note whether the coordinates, ranges, or reference lines changed. Search with both the new and existing aliases and confirm they return the same point.

For a correction to coordinates, include the before and after values, source and year for each affected axis, the calculations, and any range changes. The Lithuania worked example includes a group object and a point object ready to copy. [Lithuania example](docs/data-methodology.md#example-ltu)
