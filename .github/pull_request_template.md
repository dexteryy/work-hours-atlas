Complete one version of this template. [简体中文模板](https://github.com/dexteryy/work-hours-atlas/blob/main/.github/PULL_REQUEST_TEMPLATE/zh-CN.md)

## Changes

<!-- List added, updated, or removed point and group IDs. For a correction, include before and after values. -->

## Sources and definitions

<!-- Link the source for each changed axis. Include period, population, source table or series, and the calculation used. Explain PPP conversion, any proxy, and each sensitivity range. Link the relevant methodology section. -->

## Chart impact

- Counts, groups, outliers, and comparability
- Reference sample revision
  <!-- If the original 24-country sample is revised, give the before and after values for both median lines. Ordinary additions, including new OECD points, leave reference membership unchanged. -->

## Verification

- [ ] `python3 build.py --check-data`
- [ ] `python3 build.py --site` and `python3 build.py`
- [ ] `python3 -m unittest discover -s tests`
- [ ] Checked affected points, filters, details, and any ranges in both language previews.

<!-- Include any limitations and the checks relevant to this PR. -->
