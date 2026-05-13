# Soundscape
Ambient canvas instrument playground with zen listening and loop recording modes.<br/>**一个带有禅意聆听与循环录制模式的环境音 Canvas 乐器游乐场。**

## Overview
- The repository now ships as a runnable Vite + React application and keeps the original prototype under origin/ for rollback and comparison.<br/>**仓库现在已经整理为可运行的 Vite + React 应用，同时保留 origin/ 下的原始原型，便于回退和对照。**
- Current architecture separates configuration into src/data, runtime orchestration into src/logic/engine and src/logic/hooks, and UI composition into src/view.<br/>**当前架构已将配置拆到 src/data，将运行时编排拆到 src/logic/engine 与 src/logic/hooks，并将界面组装拆到 src/view。**
- The migration is functional and buildable today, while future Unity work can continue extracting more pure sequencing and rule code out of the engine layer.<br/>**这次迁移已经达到可运行、可构建的状态，但面向未来 Unity 的迁移仍可继续把更多纯时序与规则代码从引擎层进一步抽离。**

## Features
- Zen mode keeps the relaxed ambient loop with occasional autonomous ripple and chime responses.<br/>**禅模式保留了放松的环境音体验，并带有偶发的自主涟漪与风铃回应。**
- Record mode includes per-track mute and clear controls, transport playback controls, looping timeline, groove BPM, and spatial erasing.<br/>**录制模式包含按轨静音与清空、走带播放控制、循环时间轴、律动 BPM 与空间擦除功能。**
- Tone.js audio playback stays behind an explicit start interaction so browser audio policies are respected.<br/>**Tone.js 音频播放仍然通过显式启动交互触发，以符合浏览器的音频策略。**

## Structure
- origin/: Preserved single-file HTML prototype from the handoff stage.<br/>**origin/：交接阶段保留下来的单文件 HTML 原型。**
- src/data/: Shared configuration, tool definitions, transport state, and UI copy.<br/>**src/data/：共享配置、工具定义、传输状态和界面文案。**
- src/logic/engine/: Canvas rendering, audio orchestration, recording, playback, and entity updates.<br/>**src/logic/engine/：Canvas 渲染、音频编排、录制回放与实体更新。**
- src/logic/hooks/: React hook that mounts the engine and exposes UI actions.<br/>**src/logic/hooks/：负责挂载引擎并向界面暴露动作的 React Hook。**
- src/view/: Screen and component composition for the React UI shell.<br/>**src/view/：React 界面壳层的 screen 与 component 组织。**

## Setup
- npm install<br/>**安装依赖：npm install。**
- npm run dev<br/>**启动本地开发服务器：npm run dev。**
- npm run build<br/>**构建生产版本：npm run build。**
- npm run preview<br/>**预览构建产物：npm run preview。**

## Deployment
- GitHub Pages is deployed through GitHub Actions with the Vite base path fixed to /Soundscape/.<br/>**GitHub Pages 通过 GitHub Actions 部署，并且已经将 Vite 的 base 路径固定为 /Soundscape/。**
- Expected public URL: https://onovich.github.io/Soundscape/<br/>**预期公开地址：https://onovich.github.io/Soundscape/。**
- In the GitHub repository settings, set Pages Source to GitHub Actions before checking the first live deployment.<br/>**在 GitHub 仓库设置中，请先把 Pages Source 切换为 GitHub Actions，再检查首次线上部署。**