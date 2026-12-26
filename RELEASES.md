# 2.2.02026122616h40m40s

网站常规维护版本。Electron 主进程、EXE、安装包和客户端下载版本不变。

- Windows 客户端加载的 `files/fjrpfztfkaltpzifbkq/w1nd0w5.html` 使用落月 API v2 搜索 QQ 音乐歌曲信息。
- 搜索结果显示歌曲、歌手和专辑，支持打开 QQ 音乐官方歌曲页面；不提供第三方音频获取或搜索结果直接加入播放器。
- 增加 15 秒超时、HTTP/API 错误提示、空结果处理、输入法回车保护与旧请求取消。
- “不再显示更新日志”按网站版本保存；脚本 URL 带版本号以更新浏览器缓存。
- 同步下载页维护公告与搜索 API 隐私说明。

验证：`node --test tests/music-search.test.cjs`；JavaScript 语法检查；API 搜索模式真实请求验证。

发布：推送 `main`，由已连接此仓库的 Netlify 站点 `imusicapp` 部署。现有客户端完全退出托盘后重新打开加载更新。
