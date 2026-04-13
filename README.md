# ai-tree-notebook-mvp

手机优先「树状分类 AI 笔记本」MVP 初始化骨架。

## 技术栈（当前阶段）

- **Vanilla HTML + CSS + JavaScript (ES Modules)**
- **Python 内置 HTTP Server** 用于本地启动

选择原因：
1. 在受限环境里无需下载前端框架也能快速落地可运行骨架。
2. 结构简单，便于后续平滑迁移到 React/Vue 等组件化方案。
3. 能优先验证信息架构（首页、树图、汇总、正文、搜索）与移动端交互。

## 本地启动

```bash
npm install
npm run start
```

启动后访问：`http://localhost:5173`

## 当前可访问页面

- 首页树状图总览（自由画布）：`#/`
- 总览说明页：`#/canvas`
- 倒数第二层汇总页：`#/summary/frontend-arch`
- 叶子节点正文页：`#/leaf/react-state`
- 全局搜索入口：`#/search`

## Mock 数据

- 树状分类结构与笔记样例位于 `src/mockData.js`
- 一级分支彼此独立并包含 `updatedAt`，首页按最近更新时间排序

## 下一步建议

1. 将拖拽缩放与惯性动画做成独立模块，补齐边界测试。
2. 接入本地存储/后端 API，实现笔记创建、编辑与同步。
3. 增加 AI 能力入口：自动摘要、自动分类、关联推荐。
