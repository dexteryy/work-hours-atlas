# 工时与薪酬全景

交互散点图比较 2025 年国家、地区、职业与职级的 65 个周工时与税前年收入数据点。收入以购买力平价美元（PPP 美元）表示。图内「口径与来源」列出数据来源、估算方法和参考线口径。

打开 [工时与薪酬全景](https://workpay.dexmage.com/)。本站由 Cloudflare Pages 托管，推送到 `main` 后会自动发布 `public/` 内的静态文件。

## 本地运行

需要 Python 3，无须安装前端依赖。请在仓库根目录运行以下命令，然后打开 [本地站点](http://127.0.0.1:8794)。

```sh
python3 -m http.server 8794 --bind 127.0.0.1 --directory public
```

运行 `python3 build.py` 可生成离线版 `work-hours-explorer.html`。双击该文件即可在浏览器使用。

## 源码

- `public/data.js` 存放数据与口径说明。
- `public/chart.js` 绘制散点图并处理图表交互。
- `public/main.js` 管理搜索、筛选、详情和比较。
