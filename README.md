# Jaysaly's personal homepage

**AI 作品集第一辑已收尾。** [进入陈列馆](https://jaysaly-cn.github.io/ai/) · [交接说明](PORTFOLIO_HANDOFF.md)。11 款项目均有 GitHub Pages 网页交互演示与完整后端源码；旧临时隧道已停用。网页演示使用合成资料，不调用在线模型。

**ToC 日用 AI 第二辑：** [六款实用工具](https://jaysaly-cn.github.io/everyday/) · [源码与验证记录](everyday/DELIVERY.md)。图片识别、去背景、语音字幕、英译中、餐单与日程，均在浏览器真实运行模型，区别于上方的 ToB 合成工作流演示。

俞凯杰的独立静态个人主页，部署目标为 `https://jaysaly-cn.github.io/`。

## 作品集结构

案例与演示页面：

- `cases/helix.html` 介绍企业 Agent 任务编排、设备执行与回执追溯，提供串行分工和设备离线的场景入口。
- `cases/coagents.html` 介绍群内分工、非作者复核与验收。0.65 的工程验证记录、0.64 隔离演示截图和 0.41 受控录屏分别标注。两款产品的完整源码仍保留在私有仓库。
- `cases/field-ai.html`：农业 AI 工具的业务流程、个人职责与公开样例。
- `demos/agent-workspace.html?view=helix` 提供可配置的工作流画布，支持并行、顺序、离线重试、回执核对与原件移交。用 `?view=coagents` 进入项目群，确认预算、查看原件、复核后验收或退回。前端以合成数据和确定性模板运行，刷新清空本轮状态。原手动部署和文档复核界面保存在 `demos/agent-steps.html`。
- `demos/coagents.html`：旧入口自动转到当前工作台；早期原型与录屏保存在 `demos/coagents-legacy.html`。
- 双工作台离线包位于 `assets/agent-workspaces.zip`。解压后直接打开任一 HTML 即可试用，项目案例和手动部署入口需联网。更新演示后，在 `everyday` 安装开发依赖，再从仓库根目录执行 `python demos/build-offline.py` 重新生成。
- `node --test demos/agent-workspace.test.mjs`：验证步骤门槛、复核版本失效、旧稿留存与人工验收。
- `cases/research.html`：SABridge 四模态方法、公开实现与复现条件。

案例区分工作经历、可核查的公开实现和合成演示。尚无完整测试口径的业务数字不作为成果展示；研究原型不宣称已复现实验或生产部署。

## AI Demo Lab

`demos/` 提供六项无需后端的交互演示：

- CoAgents Agent 运营闭环案例
- 豆田节肢动物目标检测标注可视化
- 夜蛾科昆虫识别结果与分类路径
- 蛋白 FASTA 序列解析与组成特征
- AgriWorld 农业世界模型环境因子与反事实轨迹可视化
- 植保智能体多 Skill、RAG、诊断仲裁与安全护栏工作流

视觉任务使用项目仓库中的真实样例数据；蛋白任务仅对内置测试样例展示已知标签。农业世界模型与植保智能体页面是基于真实项目机制设计的交互产品原型。真实模型推理仍需独立部署 API，这些演示不在 GitHub Pages 上运行后端、数据库或存储密钥。另设的 everyday 工具在浏览器运行模型，部分权重随静态资源分发。

## 本地预览

2026-12-14 更新了两套网页演示的后台浏览器录屏，见 `cases/helix.html#demo-video` 和 `cases/coagents.html#demo-video`。视频使用模拟数据，附 WebVTT 中文字幕。两页均在工程验证部分保留历史录屏及实机说明。首页和案例页使用 WebP 预览，必要时改用 PNG 或可点击的文本入口。

在此目录运行：

```powershell
python -m http.server 8080
```

然后访问 `http://localhost:8080/`。

## 发布

该仓库无需构建。将 `main` 分支推送到 GitHub 上名为 `Jaysaly-cn.github.io` 的公开仓库，并在仓库设置中选择 **Deploy from a branch → main / (root)**。
