<div align="center">

<img src="./public/favicon.svg" width="112" height="112" alt="极简历" />

# 极简历 Minimal Resume

> 精简有力，简历好看更耐看 —— 本地优先、极简风格的简历制作工具：可视化编辑、A4 实时预览、一键导出 PDF。

[![release](https://img.shields.io/badge/release-v0.0.1-3b82f6?style=flat-square)](https://github.com/handsometaoa/minimal-resume)
[![license](https://img.shields.io/badge/license-个人学习，商用需授权-f59e0b?style=flat-square)](./LICENSE.md)
[![platform](https://img.shields.io/badge/platform-Web-0ea5e9?style=flat-square)](https://handsometaoa.github.io/minimal-resume/)
[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square)](https://vite.dev)
[![Node](https://img.shields.io/badge/node-%3E%3D20.19-339933?style=flat-square)](https://nodejs.org)

**代码公开仅供学习参考：个人学习与研究免费；商业使用、再分发或二次发布须事先取得作者授权。**

[在线体验](https://handsometaoa.github.io/minimal-resume/) · [功能特性](#功能特性) · [预览](#预览) · [本地开发](#本地开发) · [授权说明](#授权说明)

</div>

## 在线体验

在线版本部署于 GitHub Pages：<https://handsometaoa.github.io/minimal-resume/>

无需安装，打开即用；所有简历数据仍只保存在你自己的浏览器中。

## 功能特性

### 内容编辑

- 工作台可视化编辑基本信息、教育、工作、项目、技能与自定义模块
- 模块展开 / 折叠、显示 / 隐藏、顺序调整；预览区首次点击框选模块，再次点击定位并展开编辑区对应模块
- Markdown 长文本输入，工具栏支持粗体、斜体、标题、无序与数字列表、缩进层级、链接、清除格式与即时预览
- 列表内按 Tab 键快速调整层级
- 编辑自动保存到浏览器，顶栏实时显示保存状态

### 版式与风格

- 六套简历风格模板，新建时预选，工作台内可随时切换
- 「版式微调」下拉面板：主题色、姓名字号、正文字号、正文行距、页边距、模块间距、基本信息对齐、头像样式，支持恢复当前模板默认值
- 纸面样式独立于界面主题，深色模式下简历纸面仍保持打印效果

### 预览与导出

- A4 真实尺寸多页预览，流式分页引擎，跨页自动补齐模块栏与经历标题
- 预览区缩放与适应宽度，移动端编辑 / 预览单面板切换
- 浏览器打印 / 导出 PDF，背景色块无需手动勾选

### 简历库

- 独立「我的简历」库：新建、重命名、复制、删除，按最近编辑排序
- 新建时可选空白或示例内容
- 每份简历独立保存内容、风格与模块顺序
- 整库 JSON 备份导出 / 导入恢复，导入为追加，不覆盖现有简历（详见[数据与备份](#数据与备份)）

### 界面与语言

- 中文 / 英文双语切换
- 浅色 / 深色 / 跟随系统三种外观
- 首页产品介绍与简历库分离，导航为首页 / 我的简历 / 关于

## 预览

| 首页（产品介绍） | 我的简历（简历库） |
| --- | --- |
| ![首页预览](docs/preview-home.png) | ![简历库预览](docs/preview-library.png) |

| 工作台（编辑与实时预览） | 工作台 · 深色模式 |
| --- | --- |
| ![工作台预览](docs/preview-workspace.png) | ![深色模式预览](docs/preview-dark.png) |

## 技术栈

- 框架：React 19 + TypeScript
- 构建：Vite 7
- 路由：React Router 7
- 样式：Tailwind CSS v4
- 组件：shadcn/ui（Radix UI）
- 图标：lucide-react
- 提示：sonner

## 本地开发

需要 Node.js >= 20.19。

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发环境

```bash
npm run dev
```

### 3. 构建生产版本

```bash
npm run build
```

### 4. 类型检查

```bash
npm run typecheck
```

### 5. 本地预览生产包

```bash
npm run preview
```

## 项目结构

```text
src/
  pages/          页面入口（首页产品介绍、我的简历、工作台、关于页）
  components/     品牌/语言/外观切换、简历缩略图、新建简历弹窗与 shadcn/ui 组件
  editor/         编辑区（编辑面板、六套风格切换、分节卡片、文案）
  preview/        预览区（A4 多页预览、流式分页引擎、缩放）
  state/          简历状态（reducer + 自动保存）、简历库存储/迁移/备份、数据规范化
  lib/            模板预设、示例数据、相对时间与工具函数
  styles/         resume.css（简历纸面与打印样式）与 themes/（六套主题）
  index.css       Tailwind 入口与界面设计令牌（浅/深两套）
public/
  favicon.svg     网站图标
```

说明：简历纸面样式（A4 排版与打印几何）独立于组件库，集中在 `src/styles/resume.css`；界面外壳样式由 Tailwind 设计令牌驱动，纸面不随深色模式翻转。

## 数据与备份

简历保存在浏览器 `localStorage`（`minimal-resume:library`），不会上传服务器。旧版的单简历数据会在首次打开时自动迁移到简历库。

- 换设备或清理浏览器缓存前，请在「我的简历」页导出整库 JSON 备份
- 「导入备份」会把简历追加到现有库中，不会覆盖已有内容
- 浏览器存储空间有限，含大头像的多份简历可能触达配额上限。上传头像会自动压缩；若历史头像过大导致空间不足，系统会移除超大头像以恢复删除、新建、重命名等操作，请重新上传头像

## 授权说明

本项目不是开源商用项目，默认禁止以下行为：

- 一切商业使用
- 一切二次分发、再发布、镜像传播
- 基于本项目修改后再次对外发布

当前仓库采用 `UNLICENSED` 方式发布，详细限制见 [LICENSE.md](./LICENSE.md)。

---

<div align="center">

如果这个项目对你有帮助，欢迎点一个 Star。

</div>
