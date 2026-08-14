# Math Lab · 数学直觉实验室

> 随时打开就能玩的数学直觉实验室，从小学算术到线性代数与微积分，全部可交互。

纯前端、无登录、离线可用。所有学习进度保存在浏览器本地（localStorage）。

## 学习路径

| 阶段 | 内容 |
|------|------|
| 小学 | 数感与十进制、乘法与面积、分数本质、小数、图形与对称、可能性 |
| 初中 | 数轴与负数、方程与天平、一次函数、二次函数、几何变换、勾股定理、概率初步 |
| 高中 | 函数变换、指数与对数、三角函数与单位圆、数列与极限、解析几何、空间向量 |
| 大学 | 线性代数（向量→点积→线性组合→线性变换→矩阵乘法→行列式→特征向量）、微积分（极限→导数→积分→泰勒级数→梯度）、概率与随机（期望与大数定律→贝叶斯） |

每个概念页包含：一句话本质 → 为什么需要它 → 可交互沙盒 → 关键直觉 → 引导式思考 → 常见误解与反例 → 自测 → 概念联系 → 掌握标记。

## 开发

```bash
npm install
npm run dev      # 开发服务器
npm run build    # 静态构建（输出 dist/，可部署到任意静态托管）
npm run preview  # 预览构建产物
```

## 技术栈

- Vite + React 19 + TypeScript
- Tailwind CSS v4（深色模式默认）
- React Three Fiber + Drei（3D 可视化）
- KaTeX（公式）、Zustand + persist（本地进度）
- HashRouter（静态托管下刷新不 404）、手写 Service Worker（PWA 离线）

## 添加新概念

1. 在 `src/content/registry.ts` 的 `CONCEPTS` 里加一条元数据；
2. 在 `src/content/<stage>/` 下创建同名 `.tsx` 文件，default export 内容组件；
3. 复用 `src/components/ui/` 与 `src/components/viz/` 的组件（规范见 `AGENT_GUIDE.md`）。

## 键盘快捷键

`/` 搜索 · `←`/`→` 切换概念 · `1`/`2`/`3` 标记掌握程度 · `b` 收藏

## 数据说明

所有进度仅存于当前浏览器的 localStorage，清除缓存会丢失；设置页支持导出 JSON 备份。
