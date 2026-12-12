请生成一个经典的「鹈鹕骑自行车」3D 网页（这是大模型前端能力测试里常见的题目），尽情发挥，做得越精彩越好。

要求：
- 产物写在当前目录：入口是 index.html，可以再拆出 JS/CSS 文件。
- 使用 Three.js r160。当前目录 ./vendor/ 下已经有本地副本：
  - ./vendor/three.module.js
  - ./vendor/addons/controls/OrbitControls.js（只从 'three' 导入）
  用 importmap 把 "three" 映射到 ./vendor/three.module.js、"three/addons/" 映射到 ./vendor/addons/。不要引用任何 CDN 或外部网络资源。
- 页面会部署到 GitHub Pages，用户主要在安卓手机浏览器上看，要支持触屏操作。
- 不要修改 ./vendor/ 里的文件。

视觉自检环境提示：
- 当前机器已安装 Chrome，路径为 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`（支持 `--headless=new --disable-gpu-sandbox --enable-webgl --ignore-gpu-blocklist --window-size=1280,800 --virtual-time-budget=4000 --screenshot=<path> <url>`）。
- 请在初版完成后，用本地 `python3 -m http.server` + 上述无头 Chrome 实际截图，**亲眼查看截图**（至少检查整体构图、鹈鹕造型与脚踏连接、车轮辐条与车架细节、场景光照与色彩质感），根据视觉问题做 2~3 轮认真迭代打磨，直到画面达到可展示的精品级水准；交付前清理临时截图（或保留 `preview.png`）并确保关闭临时 HTTP 服务。
