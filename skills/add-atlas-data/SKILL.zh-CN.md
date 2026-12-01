# 为《工时与薪酬全景》贡献数据

[English / 可加载的 Agent Skill](SKILL.md)

从贡献者指定的对象出发，明确地区、职业或职级和参考期。贡献者未指定年份时，采用图谱的比较参考年。可提交新增点、既有点更正，或说明当前证据缺口的研究结论。

## 1. 阅读最新图谱配置

上游仓库是 GitHub 上的 `dexteryy/work-hours-atlas`，目标分支为 `main`。可以复用适合当前任务的本地工作副本。确认哪个远程指向上游，拉取其 `main` 后从取得的版本创建主题分支，保留本地已有的其他工作。没有工作副本时，运行以下命令。

```sh
git clone --origin upstream https://github.com/dexteryy/work-hours-atlas.git
cd work-hours-atlas
git switch -c data/your-topic upstream/main
```

在工作副本中阅读 `data/atlas.json`、`docs/data-methodology.zh-CN.md`、`CONTRIBUTING.zh-CN.md`、默认 PR 模板 `.github/pull_request_template.md` 和 `.github/workflows/validate-data.yml`。中文 PR 模板位于 `.github/PULL_REQUEST_TEMPLATE/zh-CN.md`。字段细节查阅 `atlas_data.py`。按 ID、两种语言的名称、别名和统计范围查重，包括汇总点和其他称呼。更正数据或补别名时沿用既有 ID。人口范围或统计对象明确不同时可以另建点，并记录相关的重叠。准备提交前，检查上游是否已有相同改动的开放 PR。 [上游仓库](https://github.com/dexteryy/work-hours-atlas)

## 2. 分别研究两条轴

寻找原始统计表、数据系列或公开的原始调查。对每项观测记录发布机构、公开链接、表格或系列及版本、具体行列或维度编码、原值及单位、发布日期或提取日期。把比较参考年、实际观测或预算期、价格基年分开记录。按需写明地域边界及居住地或工作地口径、行业或职业代码和职级、年龄、就业身份及全兼职覆盖。用微观数据时，记录筛选、权重和如何处理缺失或变动工时。说明两轴对应的人群为何可以配对。

- **工时**以每周小时计。国家或地区的目标是所有就业者的主业平均通常周工时，包含兼职和自雇。核对实际或通常工时、主业或所有工作，以及数据是否只覆盖雇员或全职。全年实际工时除以 52 得到周均实际工时。用它估计目标人群的主业通常工时，需要另有依据。
- **收入**以 PPP 美元计税前年收入。国家或地区的目标是全经济受雇人员的年平均全职当量工资，并采用图谱价格基年。记录工资期间、统计类型及组成、是否包含奖金或股权、年化和调价步骤，以及 FTE 的输入和分母。OECD 的 FTE 算法用全职雇员平均通常周工时除以全部雇员平均通常周工时。本币模型应按适用口径，用有依据的全国消费 PPP（每国际元所需本币）除一次。已可比的 PPP 系列直接采用。核对 GDP PPP、市场汇率、住户收入和雇员工资中位数是否与目标口径混淆。

分别判断每条轴的证据能否直接比较、能否支撑项目口径允许的代理或模型，或暂不足采用。说明每项有依据的口径差异，包括人群和日期。为代理和模型给出输入、算式、假设、使用理由及局限。即使图谱其他点使用过这种代理，也要为当前对象单独验证。任一轴的中心值证据不足时，暂缓录入，告知贡献者已核实的证据、缺失的输入，以及能补足缺口的来源或待确认事项。例如，只有全年实际工时和雇员工资中位数时，国家点所需的两个目标值都仍需补证。只更正来源或标签时保留已发布坐标。

## 3. 更新并验证配置

- 在 `data/atlas.json` 中使用稳定唯一的点位 `id`、`name.zh` 和 `name.en`，以及符合证据类型的现有 `kind`。复用合适的 `group`。新分组需要唯一 ID、`family`（`geo` 或 `job`）、双语 `name` 和易区分的 `#RRGGBB` 颜色。按图上标签和搜索需要添加 `shortName` 和 `aliases`。
- 按配置的轴单位和精度填写数值 `hours`、`pay`。在 `sources` 中登记一手 HTTPS 链接和准确定位信息，把 `sourceIds` 分别关联到 `hours`、`pay` 和 `ppp` 的方法。用相符的 `profile` 或在点上填写 `method`。点的 `profile` 优先于分组默认值，点的 `method` 可覆盖该口径的字段。核对继承后的观测年份、`pay.basisYear`、PPP 年份和因子，以及双语方法和代理说明。已换算为 PPP 而独立换算年份未知时，`ppp.year` 可为 `null`。适用时用 `parameterIds` 引用已登记的模型输入。两轴均有证据支撑的新点使用 `documented`。`legacy` 和 `unknown` 仅用于数据口径中描述的既有情形。
- 仅在模型上下界可复算且包含中心值时，填写相应轴的 `ranges.hours` 或 `ranges.pay`。用双语 `method.range` 说明两端假设及其与中心值算法的差别，`type` 设为 `modelSensitivity`。缺少依据的范围省略。
- 普通新增点，包括 OECD 国家，保留 `reference.members` 原有 24 个成员。更正基准成员的工时或收入，或明确要求改动成员范围时，按基准修订处理。根据成员列表计算并报告两条中位线的改动前后数值，包含数值未变的一条。

用 Python 3.8 或更新版本运行以下检查。若命令有变动，以当前贡献指南和工作流为准。

```sh
python3 build.py --check-data
python3 build.py --site
python3 build.py
python3 -m unittest discover -s tests
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

最后一条命令启动预览。打开 `http://127.0.0.1:8794` 下的 `/en/` 和 `/zh/`，检查搜索、绘图位置、筛选、详情和敏感性区间。增加极值时，确认全景包含该数据。审阅改动，只暂存配置和必要的研究说明。生成的站点与离线文件留在本地。

## 4. 向上游提交 PR

贡献者要求提交时，使用已获授权的 GitHub 账号。重新获取上游 `main`，将最新提交纳入主题分支，并重跑受影响的检查。在主题分支上提交审阅后的变更。准备标题，并按 `.github/pull_request_template.md` 填好正文，正文文件无需随提交上传。正文包括变更的 ID、更正前后的数值、受影响各轴的一手证据及可复算的算法、可比性和图表影响、基准影响及实际完成的检查。

有上游写权限时，将主题分支推送到确认过的上游远程，例如 `git push -u upstream HEAD`。没有上游写权限时，使用现有 fork 或以获授权的账号创建 fork。以下示例使用个人 fork，且假设 `atlas-fork` 远程名尚未使用。核对 fork 的上游归属，使用该 fork 的实际克隆地址和有认证的 Git 连接。已有 fork 时跳过创建。 [GitHub CLI 的 fork 文档](https://cli.github.com/manual/gh_repo_fork)

```sh
gh auth status --hostname github.com
gh repo fork dexteryy/work-hours-atlas --clone=false --remote=false
fork_owner=$(gh api user --jq .login)
git remote add atlas-fork "https://github.com/$fork_owner/work-hours-atlas.git"
git push -u atlas-fork HEAD
```

将 `branch` 设为主题分支名，可用 `git branch --show-current` 查看。从个人 fork 提交时，使用 `head_owner=$fork_owner` 和 `head_ref="$head_owner:$branch"`。直接推送上游时，使用 `head_owner=dexteryy` 和 `head_ref=$branch`。检查准确的来源分支，相同改动已有开放 PR 时沿用。 [GitHub PR API](https://docs.github.com/en/rest/pulls/pulls)

```sh
gh api --method GET repos/dexteryy/work-hours-atlas/pulls \
  -f state=open -f base=main -f "head=$head_owner:$branch" --jq '.[].html_url'
```

查询成功且没有匹配结果时，用准备好的标题和正文文件（`pr_title` 和 `pr_body`）向上游 `main` 创建一个 PR。 [GitHub CLI 的 PR 文档](https://cli.github.com/manual/gh_pr_create)

```sh
gh pr create --repo dexteryy/work-hours-atlas --base main --head "$head_ref" \
  --title "$pr_title" --body-file "$pr_body"
```

使用组织拥有的 fork，或环境没有 `gh` 时，先用已认证的 GitHub 集成或 Git 远程发布主题分支。然后通过集成、REST API 或 GitHub 网页中的 **compare across forks** 功能提交。把实际 fork 和主题分支设为来源，把 `dexteryy/work-hours-atlas:main` 设为目标。如果用 API，调用 `POST /repos/dexteryy/work-hours-atlas/pulls`，`head` 填 `owner:branch`，`base` 填 `main`，并带上准备好的 `title` 和 `body`。核实实际 PR 链接、上游目标、来源仓库和分支后再报告成功。创建结果不明确时，先查来源分支，再决定是否重试。让维护者审阅及合并。 [从 fork 创建 PR](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork)

如果网络、认证或权限阻断提交，交付已检查的分支或可应用的 Git 补丁、基线提交和填好的 PR 正文。说明还剩下推送到 fork、从已发布分支创建 PR 或其他哪一步。
