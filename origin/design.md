🎵 Soundscape 项目交接文档

文档最后更新日期: 2026-05-13

1. 项目基本信息 (Project Overview)

项目英文名称: Soundscape

项目中文名称: 音景 - 极简音乐社交空间

项目形态: Web 单页应用 (SPA - Single Page Application)

核心理念: 提供一个极简、休闲、放松的“慢节奏”空间。玩家通过与屏幕上的元素互动，产生对应的声音（乐器/自然声）和视觉反馈，组合成独特的音景。强调氛围感 (Chill) 和沉浸式体验。

技术栈概述: HTML5 Canvas +原生 JavaScript + Tone.js (音频引擎) + Tailwind CSS (UI 框架)。

2. 需求设计文档 (Requirements & Design)

2.1 核心玩法模式

游戏包含两种主要运行模式，可通过顶部 UI 随时切换：

禅模式 (Zen Mode):

目标: 纯粹的体验与放松。

机制: 玩家点击/滑动触发乐器和视觉效果。

特殊表现: 后台会基于极低的概率（例如 Math.random() < 0.003），自动触发随机位置的涟漪或风铃，以此模拟“其他玩家的存在”，营造弱社交、陪伴感的氛围。在此模式下，不显示音轨录制面板。

录制模式 (Record Mode):

目标: 创作个人的环境音乐循环 (Ambient Loop)。

机制: 提供多轨录音机 (空间序列器)。停止随机生成的“其他玩家”事件。

功能:

多轨控制: 提供不同乐器的独立音轨控制（静音、清空整轨）。

走带控制 (Transport): 播放 (Play)、暂停 (Pause)、停止 (Stop)、录制 (Record)、倒放 (Reverse)、快进 (Fast Forward)、快退 (Rewind)。

时间轴: 动态显示当前播放进度，录制时间会自动无限延伸。

局部擦除: 橡皮擦工具可基于空间位置（屏幕坐标 X, Y）擦除附近已录制的音符。

2.2 乐器与工具设定 (Instruments & Tools)

所有乐器都在 TrackConfig 和 triggerInstrument 函数中定义。

涟漪 (Ripple): 点按触发。声音为柔和的电钢/合成器和弦。视觉为扩散的水波纹。X轴位置决定左右声道/音色微调，Y轴位置（高度）决定音高 (Pitch)，使用预设音阶 scale。

风铃 (Chimes): 滑动/碰撞触发。声音为清脆的金属碰撞声。视觉为悬挂的物理线条，划过时产生受力摆动。

木鱼 (Woodfish): 点按触发。声音为短促的膜质打击乐。视觉为扩散并渐渐消失的菱形。

青蛙 (Frog): 点按触发。声音为低沉的 FM 合成哇叫声。视觉为带形变的波动圆环群。

蟋蟀 (Cricket): 点按触发。声音为带颤音的高频短促合成音。视觉为跳跃消散的绿色小火花。

风声 (Wind): 按住屏幕拖动触发。声音为经过低通滤波的粉红噪声。滑动速度越快，风声越强（音量变大，滤波器频率升高）。松开即停止。视觉为沿风向快速移动的淡色线条。

空间橡皮擦 (Eraser): 功能性工具。在录制模式下，抹除画布上特定物理范围内的已录制事件。

2.3 背景律动 (Groove)

机制: 独立的背景节拍器。

声音: 极简的底鼓 (Kick) 和偶尔的踩镲 (Hihat)。

控制: 可在左侧面板开启/关闭，并通过滑块实时调节 BPM (40 - 100)。

视觉: 底鼓触发时屏幕边缘会有轻微闪动。

3. 技术文档 (Technical Architecture)

3.1 核心组件与依赖库

index.html: 唯一的 HTML 容器，承载所有逻辑和样式。

Tailwind CSS (CDN): https://cdn.tailwindcss.com。用于快速构建 UI 布局。

Tone.js (v14.8.49 CDN): https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js。核心音频引擎。

3.2 架构模块说明

UI 渲染层 (#ui-layer): 基于 DOM 元素和 Tailwind 构建，绝对定位在 Canvas 之上。拦截点击事件 (pointer-events-auto) 防止穿透到 Canvas。

Canvas 渲染引擎 (animate loop):

使用 requestAnimationFrame 驱动。

使用半透明清屏 ctx.fillStyle = 'rgba(..., 0.35)' 实现残影/拖尾效果 (Motion Blur)。

遍历 entities 数组，更新并绘制所有活动的视觉对象。

音频引擎 (initAudio):

所有的乐器都被初始化为 Tone.PolySynth，这非常重要，它可以处理同一帧内大量事件并发时的多重发声，避免底层调度器崩溃。

共享全局效果器链 (Effect Chain)：Synth -> Delay -> Reverb -> Destination。

使用 triggerAttackRelease 触发声音。关键约定： 为了保证录制回放时时间轴绝对单调递增 (Strictly Monotonic)，所有声音触发时间参数必须使用 Tone.now() + Math.random() * 0.005，引入微小的随机偏移，防止同帧冲突。

空间录音机系统 (transState, playTime, tracksData):

状态机: STOPPED (0), PLAYING (1), PAUSED (2), RECORDING (3), REVERSING (4)。

数据结构: 每个乐器维护一个事件数组 events: [{ time, action, x, y, data }]。

回放机制 (playEventsInWindow): 在 animate 循环中，计算上一帧到这一帧的 Delta Time (dt)，播放落在这个时间窗口 [prevTime, playTime] 内的所有记录事件。

输入处理 (handlePointerDown, handlePointerMove, handlePointerUp):

统一处理鼠标和触摸事件。

如果处于录制模式且正在录制，则通过 recordEvent 将交互记录到当前工具的音轨数据中。

3.3 关键技术踩坑与注意事项 (Troubleshooting & Tips)

音频上下文启动: 现代浏览器要求用户交互后才能启动 AudioContext。因此设计了最初的 start-btn（进入空间），点击后才执行 await Tone.start()。

同帧并发崩溃 (Start time must be strictly greater than previous start time): 这是 Tone.js 常见报错。在快退、快进或录制极密集声音时容易触发。解决方案: 确保使用 PolySynth，并且传递给 triggerAttackRelease 的 time 参数必须大于上一次触发的时间（通过加极小的随机数 jitter() 解决）。

滤镜节点错误 (Cannot use 'in' operator to search for 'context' in xxx): 曾经尝试用 Tone.AutoFilter 连接 LFO，但由于其设计问题引发错误。解决方案: 目前风声的动态滤镜使用的是标准的 Tone.Filter 配合 Tone.LFO。

切后台导致的 Delta Time 突变: 当页面在后台时，requestAnimationFrame 会暂停，切回前台时计算出的 dt 极大，会导致快进式爆发播放。解决方案: 限制最大 dt：if (dt > 0.1) dt = 0.016;。

4. 启动指南 (Getting Started)

创建一个名为 index.html 的文件。

将提供的单文件源代码复制到 index.html 中。

运行方式 1 (推荐): 使用本地 HTTP 服务器打开文件。例如，使用 VS Code 的 Live Server 插件，或者在命令行运行 python -m http.server 然后访问 http://localhost:8000。

运行方式 2 (备选): 直接在浏览器中双击打开 index.html 文件。但注意，部分浏览器的跨域策略可能会限制本地文件协议 (file://) 下的某些脚本执行，导致页面无法正常加载。

进入页面后，点击“进入空间”以初始化音频引擎并开始游戏。

5. 美术与 UI 约束 (Art & UI Guidelines)

为了保持项目“极简、放松、Chill”的基调，后续接手开发的 AI 需严格遵守以下约束：

颜色面板 (Color Palette):

主要背景: 极浅蓝灰色 (e.g., #f7f9fc, Tailwind: slate-50 变体)。

文字主色: 柔和的深灰色 (e.g., #4a5568, #475569)，禁止使用纯黑 (#000000)。

辅助文本: 浅灰色 (e.g., slate-400, slate-500)。

乐器主题色: 应选择具有一定饱和度但不过分刺眼的颜色（例如：风铃 slate-400，涟漪 blue-400，木鱼 amber-600，青蛙 green-500，蟋蟀 lime-400）。

排版 (Typography):

主要字体: Quicksand (Google Fonts)。字体风格偏圆润、现代。

字重: 使用细体 (300) 和常规体 (400) 为主，少量使用中等 (500)。避免使用粗体。

间距: UI 元素应保持宽敞的呼吸感 (Padding/Margin 要足)。使用 tracking-widest 等增加字母间距以提升高级感。

UI 样式风格:

大量使用毛玻璃效果 (Glassmorphism): 表现为半透明的白色背景、强烈的背景模糊 (backdrop-filter: blur())、微弱的白色边框和轻微的阴影。参考类名 .glass-panel。

按钮必须圆润: 使用 rounded-full 或大圆角 (border-radius: 16px / rounded-2xl)。

避免生硬的边框，尽量使用颜色过渡和阴影来区分层级。

动画与视觉反馈:

所有的状态切换 (Hover, Active, 出现/消失) 必须包含平滑的 transition (通常持续 0.2s - 0.4s)。

Canvas 渲染时，采用带透明度清屏的方式产生拖尾（残影），不宜过度清晰。

交互设计:

避免复杂的表单或配置页面。所有配置应通过直接的开关、滑块，且需提供默认的最优体验参数。

绝对禁止使用浏览器原生的 alert() 或 confirm() 弹窗。