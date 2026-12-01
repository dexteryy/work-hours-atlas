---
name: add-atlas-data
description: Research, add, or correct country, region, occupation, or job-level points in the Work Hours & Pay Atlas. Use for a requested atlas data contribution, including source verification, comparability, local validation, and opening a GitHub pull request when authorized.
---

# Add data to the Work Hours & Pay Atlas

[Simplified Chinese](SKILL.zh-CN.md)

Start with the contributor's target. Resolve its geography, occupation or level, and reference period. Use the atlas comparison year when the contributor leaves it open. A contribution can be a new point, a correction to an existing point, or a research finding that explains why an addition cannot yet be supported.

## 1. Read the current atlas

The upstream repository is `dexteryy/work-hours-atlas` on GitHub. Its base branch is `main`. Use an existing checkout if it is safe to work in. Identify the remote that points to upstream, fetch its `main`, and start a topic branch from the fetched ref. Keep unrelated local work intact. From a fresh workspace, use:

```sh
git clone --origin upstream https://github.com/dexteryy/work-hours-atlas.git
cd work-hours-atlas
git switch -c data/your-topic upstream/main
```

Read `data/atlas.json`, `docs/data-methodology.md`, `CONTRIBUTING.md`, `.github/pull_request_template.md`, and `.github/workflows/validate-data.yml` in that checkout. Consult `atlas_data.py` for schema details. Look for existing points by ID, names in both languages, aliases, and statistical coverage, including aggregates and alternate names. Update the existing ID for a correction or an alias. Add a separate point only when it represents a distinct population or scope, and document relevant overlap. Check open upstream PRs for the same change before preparing a submission. [Upstream repository](https://github.com/dexteryy/work-hours-atlas)

## 2. Research each axis independently

Find the primary table, data series, or public original survey. For each observation, record the publisher, public URL, table or series and version, exact row and column or dimension codes, original value and unit, and publication or retrieval date. Record the comparison year, actual observation or budget period, and price basis year separately. Note the geographic boundary and residence or workplace basis, industry or occupation code and level, age, employment status, and full-time or part-time coverage where relevant. For microdata, retain the selection, weights, and treatment of missing or variable hours. Explain why the hours and pay populations can be paired.

- **Hours** uses hours per week. For a country or region, target mean usual hours at the main job for all employed people, including part-time workers and the self-employed. Check actual versus usual hours, main versus all jobs, and whether the source only covers employees or full-time workers. Dividing annual actual hours by 52 gives a weekly average of actual hours. A bridge to usual main-job hours needs separate evidence for the target population.
- **Pay** uses annual pre-tax PPP dollars. For a country or region, target mean full-time-equivalent employee wages across the economy at the atlas price basis. Record the wage period, measure and components, whether bonuses or equity are included, any annualization, price adjustment, and the FTE input and denominator. The OECD FTE method uses average usual weekly hours of full-time employees divided by those of all employees. For a defensible local-currency model, use the documented national consumption PPP in local currency per international dollar, at the documented basis, and divide once. Use an already comparable PPP series directly. Check for GDP PPP, market exchange rates, household income, and median employee earnings before treating a value as the target statistic.

Decide separately for each axis whether the evidence supports a directly comparable observation, a proxy or model permitted by the project's methodology, or neither. Explain every supported departure from the target measure, including cohort or date differences. For a proxy or model, give the inputs, formula, assumptions, reason for using it, and likely limitations. Validate the proxy for the target even when the atlas already uses it elsewhere. If either center value remains unsupported, report the verified evidence, the missing input, and the next source or clarification that could resolve it. Leave that point out of the change. For example, annual actual hours and median employee earnings alone leave both national target measures unresolved. Preserve a published coordinate when making a source-only or label-only correction.

## 3. Update and verify the configuration

- Edit `data/atlas.json` with a stable unique point `id`, `name.zh` and `name.en`, and an existing `kind` that matches the point's evidence. Reuse a compatible `group`. A new group needs a unique ID, `family` (`geo` or `job`), bilingual `name`, and distinct `#RRGGBB` color. Use `shortName` and `aliases` when they improve chart labels or search.
- Enter `hours` and `pay` as numbers in the configured axis units and precision. Register primary HTTPS links and exact locators under `sources` and attach `sourceIds` to the methods for `hours`, `pay`, and `ppp`. Use a matching `profile` or write a point-level `method`. A point profile takes precedence over the group's default, and point methods override fields within the resulting profile. Review the effective method including observation years, `pay.basisYear`, PPP year and factor, and bilingual method and proxy notes. `ppp.year` may be `null` when the published series already applies PPP and its independent conversion year is unknown. Use `parameterIds` for registered model inputs where applicable. Use `documented` for new points supported by evidence for both axes. Reserve `legacy` and `unknown` for the existing cases described in the methodology.
- Add `ranges.hours` or `ranges.pay` only when the corresponding model bounds can be reproduced and contain the center. Document the assumptions behind each pair of bounds and any difference from the center calculation in the bilingual `method.range` note with `type: modelSensitivity`. Omit unsupported ranges.
- Keep the original 24-member `reference.members` list for ordinary additions, including OECD points. A correction to a member's hours or pay, or an explicitly requested membership revision, is a benchmark revision. Calculate and report before and after for both medians from the listed members, even if one median stays the same.

Run the repository checks with Python 3.8 or later. Use the exact commands from the current contribution guide or workflow if they have changed.

```sh
python3 build.py --check-data
python3 build.py --site
python3 build.py
python3 -m unittest discover -s tests
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

The last command serves the preview. Open `/en/` and `/zh/` at `http://127.0.0.1:8794` and check search, plot position, filters, details, and any sensitivity range. For a new extreme, verify that the overview includes it. Review the diff and stage only the configuration and any necessary research notes. Leave generated site and offline outputs out of the commit.

## 4. Submit the upstream pull request

When the contributor requests submission, use the available authorized GitHub account. Fetch upstream `main` again, integrate any newer commits into the topic branch, and rerun affected checks. Commit the reviewed change on the topic branch. Prepare a title and a filled `.github/pull_request_template.md` body outside the commit. Include changed IDs, old and new values for corrections, primary evidence and reproducible calculations for each changed axis, comparability and chart impact, benchmark impact, and checks actually run.

With write access to upstream, push the topic branch to the verified upstream remote (for example, `git push -u upstream HEAD`). Otherwise use an existing fork or create one under the authorized account. The following example uses a personal fork and an unused `atlas-fork` remote name. Check the fork's parent and use its actual clone URL with an authenticated Git transport. Skip fork creation if it already exists. [GitHub CLI fork reference](https://cli.github.com/manual/gh_repo_fork)

```sh
gh auth status --hostname github.com
gh repo fork dexteryy/work-hours-atlas --clone=false --remote=false
fork_owner=$(gh api user --jq .login)
git remote add atlas-fork "https://github.com/$fork_owner/work-hours-atlas.git"
git push -u atlas-fork HEAD
```

Set `branch` to the topic branch (`git branch --show-current`). For a personal fork, use `head_owner=$fork_owner` and `head_ref="$head_owner:$branch"`. For a direct upstream push, use `head_owner=dexteryy` and `head_ref=$branch`. Check the exact head and reuse an open PR for the same change. [GitHub PR API](https://docs.github.com/en/rest/pulls/pulls)

```sh
gh api --method GET repos/dexteryy/work-hours-atlas/pulls \
  -f state=open -f base=main -f "head=$head_owner:$branch" --jq '.[].html_url'
```

If the lookup succeeds and finds no match, open one PR against upstream `main` using the prepared title and body file (`pr_title` and `pr_body`). [GitHub CLI PR reference](https://cli.github.com/manual/gh_pr_create)

```sh
gh pr create --repo dexteryy/work-hours-atlas --base main --head "$head_ref" \
  --title "$pr_title" --body-file "$pr_body"
```

For an organization-owned fork or an environment without `gh`, publish the topic branch using an authenticated GitHub integration or Git remote. Then use the integration, the REST API, or **compare across forks** in GitHub to submit. Select the actual fork and topic branch as the head and `dexteryy/work-hours-atlas:main` as the base. In the API, `POST /repos/dexteryy/work-hours-atlas/pulls` with `head` set to `owner:branch`, `base` set to `main`, and the prepared `title` and `body`. Verify the resulting PR URL, upstream base, and head repository and branch before reporting success. After an ambiguous response, look up the head before retrying. Leave the PR open for maintainer review. [Creating a PR from a fork](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork)

If network access, authentication, or permissions block submission, deliver the checked branch or an applicable Git patch, the base commit, and the filled PR body. Identify the specific remaining step, such as pushing to a fork or opening the PR from an already published branch.
