# Math Lab 内容开发规范（内部文档）

你在为「Math Lab 数学直觉实验室」编写概念内容组件。这是一个纯前端 React + TypeScript + Tailwind v4 项目，深色模式默认（class 策略，`dark:` 前缀）。

## 你要交付什么

每个概念 = 一个 `.tsx` 文件，放在 `src/content/` 下的指定路径（见任务分配）。
文件 **default export 一个无 props 的 React 组件**，渲染概念页的正文。
页面外壳（标题、一句话本质、掌握标记按钮、前后导航）由框架提供，**不要**在内容里重复标题和本质句。

## 必须使用的共享组件（先读它们的源码确认 props）

全部在 `src/components/` 下：

- `ui/Section.tsx` — `<Section title="...">children</Section>` 结构化小节（无 icon prop）
- `ui/VizPanel.tsx` — `<VizPanel title onReset controls={<>滑块们</>}>可视化</VizPanel>` 所有可视化的统一容器
- `ui/Slider.tsx` — `<Slider label value min max step onChange format />` 参数滑块
- `ui/Reveal.tsx` — `<Reveal question hint>答案解释</Reveal>` 引导式思考（先想再看）
- `ui/Misconception.tsx` — `<Misconception wrong="错误说法">纠正与反例</Misconception>`
- `ui/Quiz.tsx` — `<Quiz question options={[{text, correct, explain}]} />` 自测选择题
- `ui/TeX.tsx` — `<TeX math="\frac{1}{2}" />` 或 `<TeX block math="..." />` KaTeX 公式
- `viz/Scene3D.tsx` — 3D 场景容器（相机/轨道控制/光照/网格/坐标轴），仅高中/大学用
- `viz/VectorArrow.tsx` — 3D 箭头 `<VectorArrow vec={[x,y,z]} color origin thickness opacity />`

**范例文件（必读，模仿它的结构和口吻）**：`src/content/university/linear-algebra/vector-essence.tsx`

## 内容结构（每个概念都要覆盖，用 Section 组织）

1. 为什么需要它（解决什么问题，2 段以内）
2. 核心沙盒（**必须可交互**：滑块/按钮/拖动，配一句“试试：……”的探索提示）
3. 关键直觉（配合可视化讲，不要课本腔）
4. 第二个动手操作区（另一个角度的交互，简单概念可并入核心沙盒）
5. 想一想（2 个 `Reveal`，问题要真的需要想）
6. 常见误解（2 个 `Misconception`，要有具体反例）
7. 自己试一试（2 个 `Quiz`，选项的 explain 都要写）
8. 它通向哪里（与前后概念的联系，1 段）

## 写作要求

- 全部中文，大白话，「建立感觉」优先于严谨性，但不能写错数学。
- **全站禁用 emoji 表情**（🎯💡✅ 之类一律不用）。UI 功能符号（▶ ✓ ✗ → 等文本字形）可以用。
- 语气：像一个耐心的朋友在演示，不是老师在讲课。多用「试试」「注意看」。
- 小学内容面向 6-12 岁：句子短、比喻多（积木、披萨、跳格子），但绝不幼稚化敷衍。
- 公式一律用 `<TeX>`，不要裸写 x^2。

## 可视化技术要求

- **小学/初中/多数高中：用内联 SVG + React state**，自己画。SVG 要 `viewBox` + `className="w-full"` 响应式。
- 深浅双主题都要能看清：SVG 内元素用 Tailwind class 上色（如 `className="fill-zinc-400 dark:fill-zinc-500"` `stroke-current`），或选双主题下都可读的中性色（#818cf8、#f472b6、#facc15、#34d399、#38bdf8 在深浅背景都可用）；避免纯黑/纯白。
- 动画：用 `requestAnimationFrame` + state，或 CSS transition。关键过程给「▶ 播放」按钮做慢动作演示时，记得组件卸载时取消 rAF。
- 3D（Scene3D）仅用于确实需要空间感的概念，**每页最多 1-2 个 Scene3D**。
- 曲面网格：用 `<mesh>` + 在 `useMemo` 里手工构造 BufferGeometry（position + index + computeVertexNormals）。
- 所有沙盒有重置（VizPanel 的 onReset）。
- 交互元素要有 hover/点击反馈。

## 硬性规则

- 只创建/修改你被分配的文件，**绝不改动** `src/components/`、`src/lib/`、`src/content/registry.ts` 或其他人的内容文件。
- 不新增 npm 依赖。可用：react、three、@react-three/fiber、@react-three/drei、katex（经 TeX 组件）、framer-motion（可选）。
- 从 `src/content/<stage>/` 引用组件的相对路径是 `../../components/...`；从 `src/content/university/<sub>/` 是 `../../../components/...`。
- 写完后逐文件验证类型（不要跑完整 build，避免和其他任务冲突）：
  ```bash
  cd /root/math-lab && npx tsc --noEmit --ignoreConfig --strict --jsx react-jsx --module esnext --moduleResolution bundler --target es2022 --skipLibCheck src/content/<你的文件>.tsx
  ```
  修到零报错为止。
- 每个文件预期 200-400 行。质量第一：可视化要真的能建立直觉，不是装饰。
