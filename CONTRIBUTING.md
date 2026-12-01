# 贡献数据

欢迎在图谱中补充地区、职业或职级，也欢迎更正现有数据。人工和自动化协作者使用相同的取证与校验流程。先读[数据口径与研究规范](docs/data-methodology.md)，再准备 pull request（PR）。

## 1. 从主分支开始

在 [GitHub 仓库](https://github.com/dexteryy/work-hours-atlas)点击 **Fork**。已有 fork 时，先在 fork 页面用 **Sync fork** 同步上游更新。克隆你的 fork，然后从最新 `main` 新建分支。有仓库写入权限时，可直接从本仓库的 `main` 新建分支。

```sh
git switch main
git pull --ff-only
git switch -c data/update-your-topic
```

## 2. 编辑数据配置

在 [`data/atlas.json`](data/atlas.json) 添加或修改数据点。修改既有点时保留 ID，新增点用唯一 ID。可复制口径相近的一行作结构参考。用两种语言写正式名称，长名称可加图上显示的短标签。为常见缩写和其他写法补搜索别名。

已有类别合适时直接引用。新增分组时给它唯一 ID、两种语言的标签和相关别名，并选一眼能与相邻类别区分的颜色。地理类分组用 `geo`，职业类用 `job`。点的类型决定图上的符号；参照相同口径的现有记录选择。

| 修改内容 | 配置字段 |
| --- | --- |
| 点位和图例名称 | `points[].name.zh` / `name.en`，可加 `shortName` 与 `aliases` |
| 点位分类 | `points[].group` 引用 `groups[].id`，`kind` 从配置已有类型中选择 |
| 分组 | `groups[].id`、`family`、`name.zh` / `name.en`、六位十六进制 `color`，可加 `aliases` |
| 点位数值 | `points[].hours` 和 `points[].pay` 直接填轴单位的数值 |
| 估计区间 | `ranges.hours` 与 `ranges.pay` 分别使用 `[下界, 上界]`，有可核实区间的轴才填写 |
| 来源与方法 | 在 `sources` 登记来源，点位通过 `profile` 引用适用口径，或通过 `method` 为这个点补充方法 |

每个改动应让审阅者能找到原始数值，并重算两轴。记录每个指标的来源链接、统计表或系列、实际统计年份和覆盖人群。X 轴写每周工时，注明原表采用通常工时还是实际工时。年度实际工时除以 52 只得到周均实际工时，用来估计主业通常周工时还需要额外依据。Y 轴写税前年收入，注明工资或总薪酬、估计口径以及 PPP 因子和基准年。采用代理或情景估计时说明限制，并记录估计区间的上下界如何得出。详见[新增数据点的取证流程](docs/data-methodology.md#adding-points)。

## 3. 本地验证和预览

使用 Python 3.8 或更新版本，无须安装前端工具。

```sh
python3 build.py --check-data
python3 build.py --site
python3 build.py
python3 -m unittest discover -s tests
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

打开[英文预览](http://127.0.0.1:8794/en/)和[简体中文预览](http://127.0.0.1:8794/zh/)，用两种语言搜索改动点，检查图上的位置、筛选、详情和区间。新增极值时，确认全景可见。离线版可直接在浏览器打开 `work-hours-explorer.html`。

提交配置和必要的研究说明即可。网站首页、语言入口、恢复页与离线 HTML 由构建生成。分享卡展示标明的示例，普通数据 PR 只需检查实时图表。已发布的兼容文件和带版本的品牌资产应继续保留。

## 4. 提出 PR

把配置加入本次提交。如有相应研究说明，也把该文档加入暂存区。检查暂存的改动后提交，并把分支推到你的 fork。

```sh
git add data/atlas.json
git diff --cached
git commit -m "Update atlas data"
git push -u origin HEAD
```

在 GitHub 选择 **Compare & pull request**，将目标分支设为本仓库的 `main`。也可在 GitHub 打开 [`data/atlas.json`](data/atlas.json)，用铅笔按钮直接编辑 UTF-8 JSON。在提交对话框选择新分支，点击 **Propose changes**，再到比较页创建 PR。

按[默认 PR 模板](.github/pull_request_template.md)填写来源、改动点和验证结果。说明改动是否影响点数、分组、可比性或参考线。

两条参考线使用 `reference.members` 列明的原 24 国基准样本。普通新增点一律保留这份成员列表，新增 OECD 或非 OECD 点都不会自动加入。PR 若修订基准成员的工时或收入，或有意改变基准成员，应注明属于基准修订，并列出工时和收入两条中位线的修改前后数值（包含未变化的一条）。

GitHub 的 **Validate data and build** 会复跑校验和构建。首次贡献者的运行可能需要仓库维护者批准。合并到 `main` 后，Cloudflare Pages 从配置构建并发布网站。

### PR 说明示例

给 `SGP` 增加一个常用英文搜索别名时，可列出受影响的点 ID、别名的新值及其选用理由，并说明工时、收入、敏感性区间和参考线的数值都保持原样。现场预览时分别用新旧别名搜索，确认结果指向同一个点。

改动数值时，应额外写明旧值和新值、每个受影响轴的来源和年份、关键换算以及区间变化。[立陶宛示例](docs/data-methodology.md#example-ltu)给出了可直接复制到配置的分组和点位对象。
