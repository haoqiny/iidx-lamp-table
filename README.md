# iidx-lamp-table

For the website iidx.fun: a userscript that adds a clear lamp table to the statistics page, grouped by difficulty tier (地力 / 个人差) for beatmania IIDX Lv11 and Lv12.

## iidx.fun 各难度点灯表

一个油猴脚本，在 [iidx.fun](https://www.iidx.fun/) 的「数据统计」页顶部显示每一档难度（未定、地力F、个人差E、地力E …… 个人差S+、地力S+）的点灯情况。

## 功能

- 每档一行彩条，按 FC / EXHC / HC / NC / EC / AC / F / NO 显示数量
- 可切换 Lv11 / Lv12，以及 HARD / NORMAL 难度表
- 点一行展开该档的全部曲目
- 默认不计 INF 歌曲，可以勾选包含

## 安装

1. 在浏览器安装 [Tampermonkey](https://www.tampermonkey.net/)
2. 新建脚本，把 `iidx-lamp-table.user.js` 的内容粘贴进去并保存
3. 登录 iidx.fun，打开「数据统计」页

如果没有显示，请在浏览器的扩展管理页为 Tampermonkey 打开「允许运行用户脚本」。

## 说明

- 脚本只读取你登录后能看到的难易度表页面，不会修改点灯记录，也不会把数据发送到其他地方
- 这是第三方工具，与 iidx.fun 官方无关；网站改版后可能需要更新
