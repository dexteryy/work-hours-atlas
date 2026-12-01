填写一种语言的模板即可。[English template](https://github.com/dexteryy/work-hours-atlas/blob/main/.github/pull_request_template.md)

## 改动

<!-- 列出新增、更新或移除的数据点和分组 ID。更正时填写修改前后的数值。 -->

## 来源与统计口径

<!-- 为每个改动的轴提供来源链接、观测期、人群、表格或序列和计算过程。说明 PPP 换算、代理和各敏感性区间，链接数据口径的相关章节。 -->

## 对图表的影响

- 点数、分组、极值与可比性
- 基准修订
  <!-- 如果修订原 24 国基准样本，请给出两条中位线各自的修改前后数值。普通新增点保留原基准成员，包括新增 OECD 国家。 -->

## 验证

- [ ] `python3 build.py --check-data`
- [ ] `python3 build.py --site` 与 `python3 build.py`
- [ ] `python3 -m unittest discover -s tests`
- [ ] 已在英文和简体中文预览中检查受影响的数据点、筛选、详情和相关区间。

<!-- 记录仍存在的限制和与本 PR 有关的检查。 -->
