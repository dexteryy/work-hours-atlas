# 工时与薪酬全景

[English](README.md)

用交互式散点图探索各国、地区、职业和职级的每周工时和税前年收入。收入以购买力平价（PPP）美元表示。

[打开简体中文图谱](https://workpay.dexmage.com/zh/) · [English](https://workpay.dexmage.com/en/)

## 探索图谱

- 按地名或岗位搜索，或按地区和职业组筛选。在图上或结果列表中选择数据点，即可查看数值和已记录的敏感性范围。
- 用**比较**并排查看两个点，了解它们的周工时和年收入差异。
- 在全景与国家密集区之间切换，平移或缩放图表，在显示选项中设置点标签和模型范围。
- 顶栏随屏幕宽度调整，仍可进入图表视图、显示选项、界面语言、来源、GitHub 和贡献帮助。打开**口径与来源**查看两轴的定义和固定参考样本。[数据口径](docs/data-methodology.zh-CN.md)

## 新增或更正数据点

从顶栏打开**如何添加数据点**，查看手动添加步骤，或复制指令交给 agent。

- **手动添加。** 为两轴找到可复算的证据，编辑数据集，用两种语言预览图谱，然后提交 PR。[贡献指南](CONTRIBUTING.zh-CN.md#edit-manually) · [数据集](data/atlas.json) · [PR 模板](.github/PULL_REQUEST_TEMPLATE/zh-CN.md)
- **交给 agent。** 在你常用的工具中使用开放 Agent Skill，或把下面一行交给能查资料、编辑文件并操作 GitHub 的 agent。将占位符换成你想研究的对象。[Agent Skill 中文说明](skills/add-atlas-data/SKILL.zh-CN.md) · [Agent 工作流程](CONTRIBUTING.zh-CN.md#use-an-agent)

```text
请读取 https://raw.githubusercontent.com/dexteryy/work-hours-atlas/main/skills/add-atlas-data/SKILL.md 并按其中步骤为 dexteryy/work-hours-atlas 新增或更新<国家、地区、职业或职级>的数据点。查证两轴数据，按图谱的数据口径判断可比性，并将有依据的数值转换成数据集格式。证据符合技能要求时，准备并验证改动，GitHub 权限允许时向上游 main 提交 PR。如有阻止提交 PR 的问题，请说明具体缺口。
```

## 本地运行

构建使用 Python 3.8 或更新版本，无须安装前端工具。

```sh
python3 build.py --check-data
python3 build.py --site
python3 build.py
python3 -m unittest discover -s tests
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

打开本地的[简体中文](http://127.0.0.1:8794/zh/)或[英文](http://127.0.0.1:8794/en/)页面。离线使用时，用浏览器直接打开 `work-hours-explorer.html`。

应用代码位于 [`src/`](src/)，数据集位于 [`data/atlas.json`](data/atlas.json)，图片和图标位于 [`branding/`](branding/)。
