# 贡献数据

[English](CONTRIBUTING.md)

欢迎在图谱中补充国家、地区、职业或职级，也欢迎更正现有数据。每项贡献都按相同标准取证并验证。[数据口径与研究规范](docs/data-methodology.zh-CN.md)

<a id="use-an-agent"></a>

## 交给 agent

替换占位符，把这一行交给能联网查证和编辑仓库文件的 agent。工具支持开放 Agent Skills 格式时，也可以加载技能目录，再告诉 agent 要研究的对象。[Agent Skill 中文说明](skills/add-atlas-data/SKILL.zh-CN.md)

```text
请读取 https://raw.githubusercontent.com/dexteryy/work-hours-atlas/main/skills/add-atlas-data/SKILL.md 并按其中步骤为 dexteryy/work-hours-atlas 新增或更新<国家、地区、职业或职级>的数据点。查证两轴数据，按图谱的数据口径判断可比性，并将有依据的数值转换成数据集格式。证据符合技能要求时，准备并验证改动，GitHub 权限允许时向上游 main 提交 PR。如有阻止提交 PR 的问题，请说明具体缺口。
```

- 证据在所声明的可比范围内支持两个坐标时，agent 准备改动并运行验证。GitHub 权限允许时，它会将分支推到本仓库或 fork，然后向本仓库的 `main` 提交 PR。
- 任一轴的证据不足时，agent 列出已找到的来源与缺口，并暂缓更新该点。
- 证据充分但缺少 GitHub 权限时，agent 准备本地改动或补丁和 PR 说明，并报告卡在哪一步。[PR 模板](.github/PULL_REQUEST_TEMPLATE/zh-CN.md)

<a id="edit-manually"></a>

## 手动编辑

### 1. 从最新主分支开始

在 GitHub 点击 **Fork**。已有 fork 时，先用 **Sync fork** 同步上游更新。克隆你的 fork，然后从最新的 `main` 建立分支。有仓库写入权限时，可直接在本仓库建分支。[GitHub 仓库](https://github.com/dexteryy/work-hours-atlas)

```sh
git switch main
git pull --ff-only
git switch -c data/update-your-topic
```

### 2. 查证来源并编辑数据集

为每个轴记录原始来源链接、统计表或系列、实际统计年份、覆盖人群和原值单位。写明从原始数值到图上坐标的计算过程，方便审阅者复算。[新增数据点的取证流程](docs/data-methodology.zh-CN.md#adding-points)

- X 轴是每周工时。注明原表采用通常工时还是实际工时。年度实际工时除以 52 得到周均实际工时。用它估计主业通常周工时还需要额外依据。
- Y 轴是以 PPP 美元表示的税前年收入。注明工资或总薪酬口径、所用的年化或全职当量换算，以及 PPP 因子和价格基年。逐项说明代理及区间端点的来源和算法。

修改既有点时保留 ID。给新增点和分组分配稳定的唯一 ID。可参照口径相近的现有记录。名称用两种语言填写，可补充图上显示的短标签和常用搜索别名。已有分组合适时直接引用。新增分组请选择容易与相邻分组区分的颜色。[数据集](data/atlas.json) · [可复算示例](docs/data-methodology.zh-CN.md#worked-examples)

| 修改内容 | 配置字段 |
| --- | --- |
| 点位名称 | `points[].name.en` 和 `points[].name.zh`，可加 `shortName` 与 `aliases` |
| 点位分类 | `points[].group` 引用 `groups[].id`。按来源和人群选择已有 `kind`，它也决定图上的符号。 |
| 分组 | `groups[].id`、`family`（地理用 `geo`，职业用 `job`）、`name.en`、`name.zh`、六位十六进制 `color`（如 `#4F6C94`），可加 `aliases` |
| 点位数值 | `points[].hours` 和 `points[].pay` 按坐标轴单位填写 |
| 敏感性区间 | 有可核实区间的轴在 `ranges.hours` 或 `ranges.pay` 中填写 `[下界, 上界]` |
| 来源与方法 | 在 `sources` 登记来源，引用适用的 `profile`，或通过 `method` 为该点补充细节。核对继承的来源和年份。 |

### 3. 本地验证和预览

使用 Python 3.8 或更新版本，无须安装前端工具。

```sh
python3 build.py --check-data
python3 build.py --site
python3 build.py
python3 -m unittest discover -s tests
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

用两种语言搜索改动点，检查位置、筛选、详情和区间。新增极值时，确认全景可见。可用浏览器直接打开 `work-hours-explorer.html` 检查离线版。[简体中文预览](http://127.0.0.1:8794/zh/) · [英文预览](http://127.0.0.1:8794/en/)

提交数据集和必要的研究说明。网站页面与离线 HTML 由仓库源文件构建生成。

### 4. 提出 PR

把数据集和必要的研究说明加入暂存区，检查改动后提交并推送分支。

```sh
git add data/atlas.json
git diff --cached
git commit -m "Update atlas data"
git push -u origin HEAD
```

在 GitHub 选择 **Compare & pull request**，目标分支设为 `dexteryy/work-hours-atlas:main`。如果通过 GitHub 网页编辑，在提交对话框选择新分支，点击 **Propose changes**，再从比较页创建 PR。按模板填写受影响的 ID、来源、验证结果，以及对点数、分组、极值、可比性和参考线的影响。可以复制中文版模板填写。[PR 模板](.github/PULL_REQUEST_TEMPLATE/zh-CN.md)

两条参考线使用 `reference.members` 列明的原 24 国基准样本。普通新增点保留这份成员列表，新增 OECD 国家也一样。如果修订基准成员的工时或收入，或有意改变基准成员，在 PR 中标明是基准修订，并列出两条中位线各自的修改前后数值。[固定参考样本](docs/data-methodology.zh-CN.md#reference-sample)

GitHub 的 **Validate data and build** 会复跑校验、构建和测试。首次贡献者的检查可能需要仓库维护者批准运行。

#### PR 说明示例

给 `SGP` 补充一个英文搜索别名时，列出点 ID、新别名和选用理由，并说明数值、敏感性区间或参考线是否受影响。预览时用新旧别名搜索，确认它们指向同一个点。

更正坐标时，补充旧值与新值、每个受影响轴的来源和年份、换算过程和区间变化。立陶宛示例包含可直接复制到数据集的分组和点位对象。[立陶宛示例](docs/data-methodology.zh-CN.md#example-ltu)
