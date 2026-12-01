# 工时与薪酬全景

交互散点图比较 2025 年国家、地区、职业与职级的 65 个周工时与税前年收入数据点。收入以购买力平价美元（PPP 美元）表示。图内「口径与来源」列出数据来源、估算方法和参考线口径。

打开 [工时与薪酬全景](https://workpay.dexmage.com/)。

## 本地运行

需要 Python 3.8 或更新版本，无须安装前端依赖。修改 `src/` 后可直接预览源码版。

```sh
python3 -m http.server 8794 --bind 127.0.0.1 --directory src
```

打开 [本地站点](http://127.0.0.1:8794)。运行 `python3 build.py` 可生成自包含的 `work-hours-explorer.html`，用浏览器打开该文件即可离线使用。

## 发布

Cloudflare Pages 从 GitHub 的 `main` 分支自动发布。构建命令为 `python3 build.py --site`，输出目录为 `public`。构建将 `src/` 的样式、数据和脚本合进单个 HTML 响应，生成的首页与离线版字节一致。混用历史资源而无法启动的旧页面会尝试访问独立恢复入口。

`public/` 下的五个旧 CSS 和 JS 路径仍可供缓存中的历史首页使用。后续功能和数据只在 `src/` 修改。站点没有独立页面路由，请求不存在的路径时返回 404。

- `src/data.js` 存放数据与口径说明。
- `src/chart.js` 绘制散点图并处理图表交互。
- `src/main.js` 管理搜索、筛选、详情和比较。
