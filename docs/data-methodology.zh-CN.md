# 工时与薪酬全景的数据口径

[English](data-methodology.md)

《工时与薪酬全景》把国家、地区、职业和职级放在同一张散点图上。横轴是每周工时，纵轴是按购买力平价换算的税前年收入。2025 年是这批点的**比较参考年**。国家工资统计、调查中位数、行业代理和预算案例可以比较量级，解读精度取决于各点的人群、来源和估算方法。

<a id="axes"></a>
## 两条轴统计什么

| | 国家及地区的目标口径 | 需要逐点说明的差异 |
| --- | --- | --- |
| **X 轴每周工时** | 全部就业者的主业平均通常周工时，单位为小时。人群含全职、兼职雇员和自雇者。 | 实际工时、兼计副业、只覆盖受雇者或全职人员、用其他地域或职业替代时，须标明。 |
| **Y 轴税前年收入** | 全经济受雇人员的年平均工资，折算到全职当量后，以 2025 年价格和全国消费 PPP 列示，单位为 PPP 美元。 | 正常工资率、现金或股权总包、中位数、培训津贴和预算代理各有边界。保留各自的统计类型，注明是否年化、调价及折算为全职当量。 |

通常工时指正常工作安排下的周工时。实际工时对应调查参考周，节假日、休假、额外值班和临时加班都会影响它。合同工时、法定工时上限和全年实际工时属于另外的统计量。国家层面的横纵轴对应不同人群，用 `pay / (hours × 52)` 会混合分母，无法得到可比时薪。点间的横、纵差额分别表示工时和收入的差异，单凭位置不能推断工作强度、生活质量或报酬的成因。 [OECD 周工时数据集](https://doi.org/10.1787/data-00306-en) · [ILOSTAT 工资和工时定义](https://ilostat.ilo.org/methods/concepts-and-definitions/description-wages-and-working-time-statistics/)

OECD 以国民账户全经济工资总额除以平均雇员人数，再乘以「全职雇员平均通常周工时 ÷ 全部雇员平均通常周工时」。这项全职当量（FTE）处理使用各国工时结构，同时保留兼职对雇员人数和工资总额的贡献。税前工资保留个人所得税和雇员个人缴费扣除前的金额。处理工资与雇主总成本、经营所得、企业股权报酬时，应核对原表定义。家庭可支配收入、人均 GDP、员工中位工资分别对应其他分母或统计量。不得拿来填补官方平均工资。 [OECD 平均年工资定义](https://www.oecd.org/en/data/indicators/average-annual-wages.html)

OECD 工资系列已按私人最终消费支出价格平减指数调至 2025 年价格，并用消费 PPP 换算，直接读取 `USD_PPP`。本币模型确认年份及价格口径后，用「本币年工资 ÷ 每国际元所需本币」换算一次。避免先按市场汇率转美元、再除本币 PPP，也不要重复换算已经是 PPP 美元的值。世界银行 WDI 的 `PA.NUS.PRVT.PP` 衡量住户和为住户服务的非营利机构最终消费支出的 PPP，与 GDP PPP 适用范围不同。历史模型对同一国家的地区沿用全国因子。美国全国因子为 1，美国地区没有另除 BEA 地区价格平价（RPP）。中国城市也没有修正当地房租和服务价格。地区实际购买力需要独立指标。 [世界银行消费 PPP 定义](https://data.worldbank.org/indicator/PA.NUS.PRVT.PP) · [BEA 地区价格平价](https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area)

**记录四种时间。** 比较参考年、实际调查或预算期、价格基年、数据发布或提取日期各自保存。例如，2026 年发布的 PLFS 年报观测期为 2025 年。公共岗位的工时代理源于 2024 年。中国科技职级来自 2026 年检索到的滚动样本情景。跨年用于 2025 年比较时，只在有明确依据时注明平减、外推或比例重标的具体公式。来源日期不明应记为未知。

<a id="reference-sample"></a>
## 固定参考线与 OECD 例外

图上的两条参考线来自最初 24 个 OECD 国家点。每个国家等权，工时和工资分别排序，各取第 12、13 项的算术平均。工时为法国 36.919 与意大利 37.203 的平均 **37.061 小时**，工资为瑞典 61,443.422 与芬兰 63,053.422 的平均 **62,248.422 PPP 美元**。它们是所选国家点的中位数，不随筛选、视窗和新增点改变。美国、加拿大、后加入的匈牙利均未纳入。OECD 总体统计和个人工资中位数各有独立定义。

固定成员为 `LUX CHE NLD BEL AUT DNK DEU NOR AUS IRL GBR FIN FRA SWE ESP KOR ISR ITA JPN POL PRT CZE GRC MEX`。

24 国的两个数值均与 2026 年 11 月 30 日提取的 OECD SDMX 原始观测一致。工资流为 `OECD.ELS.SAE,DSD_EARNINGS@AV_AN_WAGE,1.0`，取 `WG / USD_PPP / A / Q / MEAN / _Z`，`TIME_PERIOD=2025`、`BASE_PER=2025`。工时流为 `OECD.ELS.SAE,DSD_HW@DF_AVG_USL_WK_WKD,1.0`，取 `HW / H_WK_PS / _T / _T / EMP / W / USUAL / _T / _T / MEAN / _Z / MAIN`，`TIME_PERIOD=2025`。`_T` 表示对应维度的总计，`_Z` 表示该维度不适用。按 `OBS_VALUE` 的原始精度比对。公开表格显示的舍入与上游后续修订应在变更中分别处理。 [OECD 工资原始表](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.ELS.SAE&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_EARNINGS%40AV_AN_WAGE&df%5Bvs%5D=1.0&dq=..USD_PPP....&pd=2025%2C2025) · [OECD 工时数据集及概览](https://doi.org/10.1787/data-00306-en)

OECD 工时数据集概览列出韩国与墨西哥用实际工时代替通常工时。韩国保留实际工时例外。墨西哥在国别方法表中又被列作主业通常工时，两份官方说明有冲突，当前序列口径待确认。国别表表述也提示日本的实际工时及全部工作、澳大利亚的全部工作、挪威的约定工时及加班处理可能影响比较。对后三国尚缺能明确对应 2025 年选中序列的解释，保留原值并记下限制。 [OECD 数据集概览](https://doi.org/10.1787/data-00306-en) · [OECD 劳动力统计来源、覆盖与定义表 3](https://www.oecd.org/content/dam/oecd/en/data/datasets/employability-data/LFSNOTES_SOURCES.pdf#page=14)

<a id="point-types"></a>
## 点的类型和证据

| 类型 | 65 点初版 | 证据及统计边界 |
| --- | --- | --- |
| `oecd` | 25 个国家 | 两轴使用所选 OECD 序列。24 国构成冻结参照，匈牙利是扩展点。工时有上述国别例外。 |
| `country` | 加拿大 | 工资使用 OECD，工时使用加拿大统计局主业通常工时的年度总计。 [加拿大统计局表 14-10-0031-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1410003101) |
| `national` | 中、美、印整体 | 美国工资为 OECD 观测，工时由 CPS 计算。中印两轴均含重构或转换，详见下文。 |
| `domestic` | 10 个地区、居民样本 | 中美印地区经过加权或模型处理。新加坡是居民样本，含官方工时及跨来源 FTE 工资估计。 |
| `public` | 中国五个公共岗位代理 | 行业工资、城市行业估算或机构预算除以在职人数，五点共用工时代理。 |
| `job` | 21 个职业或职级 | 正常工资、总包、职业调查、津贴、行业薪资等依来源而定。较多美国工时使用通常主业至少 35 小时的全职雇员调查或代理。 |

颜色表示图中的研究分组，点形表示统计类型。一个点可以有一轴直接来自原表，另一轴为代理。`documented` 表示能追溯所声明的观测或估算方法，工时及工资的观测年应明确，工时、工资与 PPP 各有公开来源。`legacy` 表示继承了历史发布值，公开取数或完整复算链条仍有缺口。`unknown` 表示所需来源或方法未知。全部类型都保留已发布的坐标及精度。历史研究中建议纳入但未出现在数据文件里的点、额外情景和区间不视为已发布数据。

**范围。** `ranges.hours` 和 `ranges.pay` 分别表示对应轴上有明确依据的模型敏感性或分析情景。它们没有置信水平，也不自动代表个人工资或工时的分布、样本最小最大值、十分位数。只有一轴有上下界时只显示该轴。没有边界就省略该轴范围，不能填零或按中心值补一个假区间。无范围表示未发布边界，不能由此判定为精确观测。中心和范围应各自说明来源，情景与中心输入不完全一致时应写清。图表显示单位中的「万」仅除以 10,000，原始数据保持 PPP 美元。

### 中、美、印整体及地区

| 点组 | 发布值的构造与局限 |
| --- | --- |
| 美国整体及地区 | 全国工资为 OECD `86,977.138`。工时以 2025 年 CPS 可用的 11 个月微观数据，按调查权重估计 16 岁以上平民就业者的主业通常工时。纳入自雇和兼职，缺失的 10 月未补样本，变动通常工时按地区、就业类别、全兼职组插补。全国中心舍入为 38.2 小时。 [美国人口普查局 2025 CPS 原始文件](https://www.census.gov/data/datasets/2025/demo/cps/cps-basic-2025.html) · [BLS 缺月说明](https://www.bls.gov/cps/methods/2025-federal-government-shutdown-impact-cps.htm) |
| 美国地区工资 | BEA `SAINC4` 第 50 行工资薪金总额以百万当年美元计，第 7020 行为工资薪金岗位数。先将工资总额还原为美元，再除以估算 FTE 岗位数。FTE 岗位数为岗位数除以 CPS 全职基准与全部雇员通常主业工时之比，中心计算以每周至少 30 小时作为全职代理。以约 1.01819 的统一因子校准，使四地区按 FTE 岗位权重汇总到 OECD 全国值。BEA 按工作地计岗位，CPS 主要按居住地计人，模型用约 ±5% 的工资敏感性范围。未以 RPP 调价。东北沿海包括纽约州、新泽西州、新英格兰六州。其他地区为扣除加州、得州及该八州后的各州与华盛顿特区。 [BEA 州个人收入数据下载](https://apps.bea.gov/regional/zip/SAINC.zip) · [BEA 州就业定义](https://www.bea.gov/data/employment/employment-by-state) |
| 中国整体及地区 | 工资由住户人均工资性收入重构雇员工资。北上深及六城按行政辖区，汇总工资总额和估计雇员人数，沿用全国的 FTE 假设与消费 PPP。工时按全部就业者加权。六城是广州、杭州、南京、成都、苏州、武汉，部分城市输入由早年数据或增幅外推。县城仅指县城镇区的代表情景，工资代理的非私营、私营、非正规权重设为 20%、50%、30%，工时借用城镇工时。农村从农村居民工资性收入和估计雇员人数重构，工时用全国与城镇就业权重推残差。多组地域存在重叠，全国点独立估计。 [国家统计局居民收入及分项](https://www.stats.gov.cn/sj/zxfb/202601/t20260119_1962321.html) · [国家统计局住户工资是否含单位公积金](https://www.stats.gov.cn/hd/lyzx/zxgk/202410/t20241016_1957024.html) |
| 印度整体及四城 | PLFS 工资重构含固定薪资雇员和临时雇员。全国输入为每月 ₹22,699、含公共工程的日薪 ₹447、平均每周 5.4 个工作日。研究用 12 个月、52 周分别年化，按两类雇员人数权重约 56.3% 和 43.7% 合成。全职代理用固定薪资雇员实际工时 48.8 × 1.02 除以两类雇员加权实际工时约 45.48，最后除消费 PPP 19.84。约 11,485 的模型值发布为 11,500。四城是德里、班加罗尔、大孟买、大海得拉巴的市政辖区，覆盖完整劳动市场，以 2011 年人口搭配 2025 年就业人口比估计相对权重。工时以各城原表为基础，不能借用全国城镇均值。 [PLFS 2025 年报，表 38、41、42、52](https://www.mospi.gov.in/uploads/publications_reports/publications_reports1780040415321_0624fb13-fb47-40bc-b470-7c7e9635c3ef_PLFS_2025_F_REV_29052026.pdf) · [MoSPI 百万人口城市劳动市场，表 8–10](https://www.mospi.gov.in/uploads/publications_reports/publications_reports1782803524108_424fcfc9-f57d-4057-b4bd-abd52aae828d_Million_plus_city_F.pdf) |

中国全国工资的完整历史算式为 `((24,555 × 1,406,585,000 − 1,870,368,245,000) ÷ 459,744,882) × 1.06 ÷ 3.46 ≈ 21,769` PPP 美元，发布值为 **21,800**。输入依次为住户人均工资性收入、2024/2025 年末人口的均值、估计雇主公积金、ILOSTAT 雇员人数。住户工资性收入已是应发口径，模型没有再还原个人所得税。雇主公积金扣减用 2024 年缴存总额乘 1.03 的增长假设，再取一半。**1.06 是 FTE 假设**，敏感性场景用 1.03–1.10。城镇周工时不足 20 小时人群约占 2% 的公开说明不足以推导这个比值。45 与 42.45 小时也只是说明公式的例数。复核应寻找同群体的全职与全部雇员通常周工时，优先按分组实测。 [国家统计局住户收入税前定义](https://www.stats.gov.cn/hd/cjwtjd/202302/t20230207_1902268.html) · [国家统计局 2025 年人口与就业](https://www.stats.gov.cn/sj/zxfb/202602/t20260228_1962662.html) · [全国住房公积金 2024 年度报告](https://www.gov.cn/zhengce/zhengceku/202506/P020250601601759182303.pdf) · [ILOSTAT 雇员人数序列](https://rplumber.ilo.org/data/indicator/?id=EMP_2EMP_SEX_STE_NB_A) · [国家统计局短工时口径说明](https://www.stats.gov.cn/zs/tjws/zytjzbqs/tcsyl/202411/t20241115_1957491.html)

**实际工时转换。** 中印缺少直接符合目标口径的工时，研究对 ILOSTAT 同国家、同来源且明确为主业的实际与通常周工时进行配对，剔除通常÷实际比值在 0.8–1.3 以外的记录，每国取 2023–2025 年中最新有效配对，共 90 国。用每国比值的中位数 `1.02933335684235` 乘实际工时输入。例如中国全国 `44.56 × 1.02933 ≈ 45.9`，印度全国 `42.20 × 1.02933 ≈ 43.4`，印度四城 `50.80 × 1.02933 ≈ 52.3`。该比值是历史研究样本的经验桥接，未在中印当地直接测得。它不修正所有主副业覆盖差异，也不通用于其他任意实际工时。 [ILOSTAT 通常工时源](https://rplumber.ilo.org/data/indicator/?id=HOW_UEMP_SEX_NB_A&lang=en&type=label) · [ILOSTAT 实际工时源](https://rplumber.ilo.org/data/indicator/?id=HOW_TEMP_SEX_NB_A&lang=en&type=label) · [中国全国实际工时模型系列](https://rplumber.ilo.org/data/indicator/?id=HOW_2EMP_SEX_NB_A)

**地区模型所用消费 PPP。** 2025 年中国和印度历史输入分别为人民币 3.46 和印度卢比 19.84 每国际元。2026-11-11 版 WDI API 分别返回约 3.459558 和 19.838916，一致到模型采用的两位小数。修订或改变保留精度应在数据变更中说明，不应借复核静默重算历史点。 [世界银行 2025 年消费 PPP 查询](https://api.worldbank.org/v2/country/CHN;IND;SGP/indicator/PA.NUS.PRVT.PP?date=2025&format=json)

### 科技职级

- **美国 L3–L7** 使用 Levels.fyi 2025 年美国跨公司总包中位数作为历史输入。平台自报样本集中于申报者及其所在公司。图谱采用研究时的舍入精度，例如报告最高档的 551,200 美元在图上录为 551,000。总包包括基薪、年度化股票价值和奖金，记录可能受一次性报酬影响。公司编号是职责近似映射，例如 Google L7 是 Senior Staff，平台最高档和 Google Principal L8 的称谓不可互换。历史研究用 2025 CPS 全职受雇软件开发者通常工时约 41.1 小时作各档共同代理，范围 40–50 小时。 [Levels.fyi 2025 年度报告](https://www.levels.fyi/2025/) · [Levels.fyi 数据与职级口径](https://www.levels.fyi/reports/archive/guides/Levels.fyi%20Compensation%20Data%20Guide.pdf) · [2025 CPS 原始文件](https://www.census.gov/data/datasets/2025/demo/cps/cps-basic-2025.html)
- **中国 P6–P9** 是阿里式大型科技公司 2025 年比较情景。历史研究从 2026 年可见的滚动自报聚合取参考，除以 1.041 后对现金与年度股权分项取整，再用全国消费 PPP。`1.041` 是情景重标假设，滚动样本记录期与公司全年实发薪酬未得到识别。股权按成熟归属或续授情景，入职年、不同归属表和股价会改变结果。每档共用 50 小时中心与 45–60 小时情景。上一版的现金及股权分项可以解释已发布金额，现行页面无法逐条重现历史样本。 [Levels.fyi 阿里中国样本](https://www.levels.fyi/companies/alibaba/salaries/software-engineer/locations/china)

比较两国科技点时，必须同时记录企业或平台样本、等级描述、与在职年限的关系、实际现金或授予时点、归属口径和独立的工时证据。不同档位的共用工时来自代理，不能据此推断同一时长或职级之间的时薪比。中国统计行业工资可作背景，但覆盖其他岗位且对股权报酬的处理不同。 [国家统计局 2025 年城镇单位工资表及定义](https://www.stats.gov.cn/sj/zxfb/202605/t20260515_1963707.html)

### 中国公共岗位

- **全国**使用 2025 年城镇非私营单位中「公共管理、社会保障和社会组织」行业平均工资 **119,465 元**，直接除以模型消费 PPP 3.46 得 **34,527.456647**。在岗职工与全部员工的工资比不等于基于工时的 FTE 系数。行业包含多种职能和单位，教师、公立医院医生、国企、机关与事业单位应在各自统计口径下识别。 [国家统计局工资表 2](https://www.stats.gov.cn/sj/zxfb/202605/t20260515_1963707.html)
- **北上深及六城**采用城市公共管理行业在岗工资代理。历史方法为等城市平均，较早数据按行业工资增长外推至 2025 年，六城的杭州、苏州、成都用省级行业工资和城市溢价插补。这跟前面的中国全行业地区工资按雇员规模合成是两个模型。当前尚欠足以逐城复算的完整公开输入表。
- **县城及乡镇**是机构预算案例。历史县城点使用云南龙陵县统计局基本工资、津补贴、奖金及绩效合计除以在职实有人数。乡镇用云南两个乡政府工资预算和在职人数合并。应复核预算年度、明确收入科目与有相同覆盖面的实际在职人头。排除雇主社保公积金、退休支出、办公和项目支出及未识别为个人收入的交通类支出。公共报表可查县级机构，现有记录不足以完整定位乡镇的两份表和全部计算项。案例是预算期的工资代理，不能外推成全国县乡均值或个人实际所得。 [龙陵县统计局 2026 年预算公开](https://www.longling.gov.cn/info/7664/4363569.htm)
- **工时**五点均采用历史研究中 2024 年公共管理行业调查周实际工时 `42.9 × 1.02933 ≈ 44.2` 的代理。地区、机关与事业机构没有各自独立工时观测。历史研究提到其他敏感性情景，65 点版没有发布这五点的上下界。

### 美国医疗、法律、金融和地方职业

| 点组 | 收入及工时边界 |
| --- | --- |
| 医疗 | PGY-1 是第一年住院医培训年薪率，由 AAMC 按住院医人数加权的津贴表和 AMA 2025 调查工时配成。大类职业工时不应替代住院培训期工时。内科和其他外科医生使用 BLS OEWS 受雇职业年平均工资。49.4 与 56.5 小时分别为医生或外科医生大类全职工时代理，无意涵盖执业所有者利润或各专科实测工时。 [AAMC 住院医津贴调查](https://www.aamc.org/data-reports/students-residents/report/aamc-survey-resident/fellow-stipends-and-benefits) · [AMA 按培训年级的工时](https://www.ama-assn.org/medical-residents/residency-life/general-surgery-residents-work-average-75-hours-week) · [BLS 2025 OEWS 表](https://www.bls.gov/oes/tables.htm) |
| 法律 | 受雇律师整体工资是 OEWS 正常工资，工时采用包含律师和法官的调查职业代理。顶薪大型律所首个完整年、第七年采用历史整理的 2025 薪级加年终及特别奖金情景，二者使用同一调查工时代理 49 小时和 45–60 小时情景。律所奖金资格因雇主而异，合伙分红属于另一类报酬。 [BLS OEWS 定义](https://www.bls.gov/oes/oes_ques.htm) · [NALP 2025 律所基薪调查](https://www.nalp.org/0625research) · [Chambers 律所调查](https://chambers.com/press-release/associate-salary-war-big-law-pay-texas-2026) |
| 金融 | 纽约市证券业是全行业均值，公开年薪输入 **561,770 美元**已经含奖金，研究以证券与基金行业全职比代理调整至 **568,905**，不再叠加另报的平均奖金。投行第一年分析师收入是薪酬调查中位数，78 小时来自 Odyssey Search Partners 2025 年调查的一、二年级合计均值，以此代理一年级。大型投行 VP 第二年是以薪酬调查锚定、考虑递延奖金及当年归属的报酬情景，65 小时中心及 55–78 小时范围亦为情景。调查样本、岗位前后台和职级的界限应保持。 [纽约州审计长纽约市证券业数据](https://www.osc.ny.gov/press/releases/2026/10/wall-street-first-half-profits-soar-nearly-46-billion) · [Odyssey 分析师工时调查结果](https://www.odysseysearchpartners.com/news/centerview-sleep-lawsuit-settles-but-wall-street-hours-stay-in-the-spotlight/) |
| 地方职业 | Fort Smith 都会区重型货车司机、Lakeland–Winter Haven 都会区零售销售员、Youngstown–Warren 都会区生产职业采用 BLS 州或都会区职业工资，工时用全国的相近或较宽 CPS 职业类全职人员代理。图中城市名用于定位，取表时以都会区代码及跨州边界为准。OEWS 许多职业以正常小时工资按每年 2,080 小时折成年工资率，另有只收年工资的职业。应核实原表规则，不用图中周工时再次年化，也不追加假定的加班溢价。地理选择本身不提供选民的个体行为或收入信息。 [BLS OEWS 全国与地方表](https://www.bls.gov/oes/tables.htm) · [BLS OEWS 方法和定义](https://www.bls.gov/oes/oes_ques.htm) |

公开调查、官表和过去模型的可复算程度不一。美国专业及地方点多能核对相应收入表或调查定义。一些微观工时代理、职级历史样本、投行递延模型及预算盘项目前只有历史计算摘要。不宜将对应中心或情景写成原表的公布值，也不要用同名现行页面替换史料数字。新增此类点时应记录足以复算的公开证据。

<a id="adding-points"></a>
## 如何核对或新增一个点

1. **先定义统计对象。** 为两轴各记下国家或行政辖区、居住地或工作地、行业或职业代码、雇佣身份、年龄和全兼职，明确均值、中位数、工资率、总包或预算案例。按岗位或职级画点时，记录等级映射和适用人群。一个点的两轴可来自不同数据集，应能解释为什么配对。
2. **分别定位原始表。** 优先使用官方统计原表或可公开查询的发布者原始调查。记录发布机构、表或数据流版本、具体行列或编码、源链接、观测年及下载或发布日。需要微观数据加工时，说明纳入条件、权重、缺月或变动工时处理。现行数据可能修订，保存可共享的查询或足以区分版本的出处和原始观测值。二手报道用于定位和背景，无法复核时说明限制。
3. **写出每项转换。** 保留原值和单位，从工资期、年化周数、年价格与消费 PPP 到应用单位逐步记录。使用全职当量或地区权重时写出计算分母和适用范围。源值已含奖金时不重复加，PPP 美元可直接纳入。看到只有 GDP、家庭收入、员工中位数或实际工时的表时，先明确指标差异，再评估是否有可解释的代理方案。缺少依据时搁置该点。
4. **标记代理及范围。** 说明为何使用代理、偏差可能来自哪里、敏感性改变哪些输入以及怎样得到两端。确有可交代的不同情况时才提供范围。不能从同图相邻点推造边界。若证据不足以支撑两个中心值，保留研究线索，等待补源。
5. **填写结构化数据并验证。** 在 [`data/atlas.json`](../data/atlas.json) 使用稳定 `id`、双语 `name`、经核对的 `group` 和 `kind`，录入 `hours`、`pay` 及可说明的 `ranges.hours` / `ranges.pay`。点级 `profile` 优先于分组的默认 `profile`，点级 `method` 可进一步覆盖各轴字段。复用已有口径时，核对继承后的 `hours.year`、`pay.year`、`ppp.year`、`pay.basisYear`、各项 `sourceIds` 以及适用的 `proxy` 和 `parameterIds`。原表已完成 PPP 处理但独立换算年份未知时，`ppp.year` 可为 `null`。若仅更新来源或注释，保留坐标。若修正旧值，提交中列明旧值、新值、证据和参考线影响。新增普通点不改 `reference.members`。用 `python3 build.py --check-data` 校验，再按贡献指南构建并预览。 [贡献指南](../CONTRIBUTING.zh-CN.md#edit-manually)

<a id="worked-examples"></a>
## 可以复核的三个例子

### 荷兰 `NLD` 直接读取原表

取两条 OECD 序列的 `2025` 行。工时 `OBS_VALUE=31.301`，工资 `OBS_VALUE=80136.33`，工资 `BASE_PER=2025`、`UNIT_MULT=0`。因此图中 `hours=31.301`、`pay=80136.33`，采用 `oecd`，无模型区间。年工资原表已完成 FTE 与 PPP 处理，可直接写入。图上两个数是不同人群的统计均值，荷兰的 31.301 小时包括兼职及自雇就业者。 [荷兰工时 CSV](https://sdmx.oecd.org/public/rest/v1/data/OECD.ELS.SAE,DSD_HW@DF_AVG_USL_WK_WKD,1.0/NLD.HW.H_WK_PS._T._T.EMP.W.USUAL._T._T.MEAN._Z.MAIN?startPeriod=2025&endPeriod=2025&format=csvfile) · [荷兰工资 CSV](https://sdmx.oecd.org/public/rest/v1/data/OECD.ELS.SAE,DSD_EARNINGS@AV_AN_WAGE,1.0/NLD.WG.USD_PPP.A.Q.MEAN._Z?startPeriod=2025&endPeriod=2025&format=csvfile)

### 新加坡 `SGP` 由官方输入构造工资估计

2025 年受 CPF 薪资记录覆盖的全、兼职雇员，官方平均月收入为 **7,198 新元**，已含奖金和加班报酬，排除雇主 CPF。劳动力调查的就业居民平均通常周工时为 **41.4**，全职就业居民为 **43.8**，居民指公民和永久居民。历史模型以就业居民工时比例近似雇员 FTE，换算为 `7,198 × 12 × (43.8 ÷ 41.4) ÷ 1.02 ≈ 89,591` PPP 美元。`1.02` 为历史研究采用的两位小数输入，2026-11-11 批次 WDI 对 2025 年返回约 `1.023815`。保留 `hours=41.4`、`pay=89591`、`ranges.pay=[84000, 96000]`，该区间反映覆盖范围与折算情景。薪资和工时来源覆盖并不完全相同，不能代表全体新加坡外籍与本地劳动力。 [SingStat 年度月均工资 Overall Economy](https://data.gov.sg/datasets/d_5d2a513a20f58239f8c449ea6c9b6ecd/view) · [新加坡人力部 2025 年劳动力报告，图 47 及表 F](https://stats.mom.gov.sg/publications/report-labour-force-in-singapore-2025/) · [WDI 新加坡消费 PPP](https://data.worldbank.org/indicator/PA.NUS.PRVT.PP?locations=SG)

<a id="example-ltu"></a>
### 以立陶宛 `LTU` 示范新增点

对相同两条序列查询 `REF_AREA=LTU`、`TIME_PERIOD=2025`。官方 CSV 的 `OBS_VALUE` 分别是 **39.043** 小时和 **58,111.602** PPP 美元，工资 `BASE_PER=2025`。这两个原值可直接用于候选点，无需插补、年化或再做 PPP。 [立陶宛工时 CSV](https://sdmx.oecd.org/public/rest/v1/data/OECD.ELS.SAE,DSD_HW@DF_AVG_USL_WK_WKD,1.0/LTU.HW.H_WK_PS._T._T.EMP.W.USUAL._T._T.MEAN._Z.MAIN?startPeriod=2025&endPeriod=2025&format=csvfile) · [立陶宛工资 CSV](https://sdmx.oecd.org/public/rest/v1/data/OECD.ELS.SAE,DSD_EARNINGS@AV_AN_WAGE,1.0/LTU.WG.USD_PPP.A.Q.MEAN._Z?startPeriod=2025&endPeriod=2025&format=csvfile)

| 候选字段 | 值与依据 |
| --- | --- |
| `id`、`name` | `LTU`，立陶宛 / Lithuania |
| `kind`、`profile` | `oecd`，复用 `oecd-observation` 的 2025 工时、工资、基年、预先 PPP 折算及公开来源 |
| `group` | 示例使用新增的 `baltic`，`family=geo`，名称为波罗的海国家 / Baltic states，示例色 `#4F6C94`。纳入前须审核边界和分组。这只是候选值。 |
| `hours`、`pay` | `39.043`、`58111.602`，采用原表精度 |
| `ranges` | 两轴均无已记录模型范围，省略 |
| `reference.members` | 无变更，立陶宛不在原始参照样本 |

把下一段对象添加到 `groups` 数组。若所审核的分组已经存在，直接引用该分组 ID 即可。

```json
{
  "id": "baltic",
  "family": "geo",
  "name": {
    "zh": "\u6ce2\u7f57\u7684\u6d77\u56fd\u5bb6",
    "en": "Baltic states"
  },
  "color": "#4F6C94"
}
```

把下一段对象添加到 `points` 数组。这里通过 `profile` 复用 `profiles.oecd-observation` 中登记的两轴数据、年份和 PPP 处理方式。两个数组中的对象用逗号隔开。

```json
{
  "id": "LTU",
  "name": {
    "zh": "\u7acb\u9676\u5b9b",
    "en": "Lithuania"
  },
  "kind": "oecd",
  "profile": "oecd-observation",
  "group": "baltic",
  "hours": 39.043,
  "pay": 58111.602
}
```

候选点用于展示从原始表到字段的过程。此次从 65 点图谱迁移数据时仅在临时构建中验证这个候选，示例本身未入图。
