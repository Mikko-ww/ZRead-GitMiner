---
title: vercel&next.js
github_url: https://github.com/vercel/next.js
zread_url: https://zread.ai/vercel/next.js
scraped_at: 2026-01-22T07:47:04.000Z
updated_at: 2026-01-22T07:47:04.000Z
---

-   [探索](/)
-   [趋势](/trending)
-   [私有仓库](/private/repo)
-   [订阅](/subscription)
-   [收藏夹](/library)


[反馈](https://zhipu-ai.feishu.cn/share/base/form/shrcnXmraOhHVJFsaJIGLe8t9Nd)

[](https://x.com/Zread_ai)[](https://discord.gg/T2XzFHRedn)

vercel/next.js

⌘K

Ask AI

-   [![Coding Plan](/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fcoding-plan.a27ad16d.png&w=256&q=75)](https://zhipuaishengchan.datasink.sensorsdata.cn/t/6h)
-   Toggle theme

-   分享
-   登录

上次索引:[2026 年 01 月 16 日](https://github.com/vercel/next.js/tree/fcfcbce3b1783cb9d5f2405e7c5d5877d799720b)

最新仓库

入门指南

[概述](/vercel/next.js/1-overview "概述")[快速开始](/vercel/next.js/2-quick-start "快速开始")

### 安装与配置

[环境配置](/vercel/next.js/5-environment-configuration "环境配置")

动态资讯

[最新更新](/vercel/next.js/6-latest-updates "最新更新")[问题与反馈](/vercel/next.js/7-issues-and-feedbacks "问题与反馈")[关于贡献者](/vercel/next.js/8-about-contributors "关于贡献者")

深度解析

### 核心架构

[框架架构概览](/vercel/next.js/9-framework-architecture-overview "框架架构概览")[Monorepo 包结构与依赖关系](/vercel/next.js/10-monorepo-package-structure-and-dependencies "Monorepo 包结构与依赖关系")[Turbopack 集成与基于 Rust 的工具链](/vercel/next.js/12-turbopack-integration-and-rust-based-tooling "Turbopack 集成与基于 Rust 的工具链")

### 服务端渲染

[React Server Components 实现](/vercel/next.js/13-react-server-components-implementation "React Server Components 实现")[RSC Payload 生成与流式传输](/vercel/next.js/14-rsc-payload-generation-and-streaming "RSC Payload 生成与流式传输")[HTML 渲染预渲染管道](/vercel/next.js/15-html-rendering-prerendering-pipeline "HTML 渲染预渲染管道")[静态站点生成（SSG）与增量静态再生成（ISR）](/vercel/next.js/16-static-site-generation-ssg-and-incremental-static-regeneration-isr "静态站点生成（SSG）与增量静态再生成（ISR）")[部分预渲染（PPR）与分阶段渲染](/vercel/next.js/17-partial-prerendering-ppr-and-staged-rendering "部分预渲染（PPR）与分阶段渲染")[动态渲染与 Suspense 边界](/vercel/next.js/18-dynamic-rendering-and-suspense-boundaries "动态渲染与 Suspense 边界")[路由匹配与请求路由系统](/vercel/next.js/19-route-matching-and-request-routing-system "路由匹配与请求路由系统")

### 客户端运行时

[App Router 客户端架构](/vercel/next.js/20-app-router-client-architecture "App Router 客户端架构")[Router Reducer 模式与状态管理](/vercel/next.js/21-router-reducer-pattern-and-state-management "Router Reducer 模式与状态管理")[客户端导航与预取](/vercel/next.js/22-client-side-navigation-and-prefetching "客户端导航与预取")[Segment 缓存与导航性能](/vercel/next.js/23-segment-cache-and-navigation-performance "Segment 缓存与导航性能")[Hydration 与 React Client Components](/vercel/next.js/24-hydration-and-react-client-components "Hydration 与 React Client Components")[Flight Data 与服务器-客户端通信](/vercel/next.js/25-flight-data-and-server-client-communication "Flight Data 与服务器-客户端通信")

### 开发工具

[开发服务器架构（next-dev）](/vercel/next.js/26-development-server-architecture-next-dev "开发服务器架构（next-dev）")[热模块替换（HMR）系统](/vercel/next.js/27-hot-module-replacement-hmr-system "热模块替换（HMR）系统")[错误覆盖与调试基础设施](/vercel/next.js/28-error-overlay-and-debugging-infrastructure "错误覆盖与调试基础设施")[Fast Refresh 实现](/vercel/next.js/29-fast-refresh-implementation "Fast Refresh 实现")[开发模式性能优化](/vercel/next.js/30-development-mode-performance-optimization "开发模式性能优化")

### 路由处理器与 API

[路由处理器实现](/vercel/next.js/32-route-handlers-implementation "路由处理器实现")[中间件与请求拦截](/vercel/next.js/33-middleware-and-request-interception "中间件与请求拦截")

入门指南

# 概述[报告问题](https://zhipu-ai.feishu.cn/share/base/form/shrcnINAJouU6SiDAHXY9N0WHAJ?prefill_Which+article+are+you+referring+to%3F+%28URL+to+the+article%29=https://zread.ai/vercel/next.js)

9 分钟等级: 入门

Next.js 是一个 React 框架，用于构建全栈 Web 应用程序，它扩展了最新的 React 功能并集成了强大的基于 Rust 的 JavaScript 工具，以实现最快的构建速度。Next.js 被全球一些最大的公司使用，它提供了一个完整的开发生态系统，自动配置打包器和编译器等底层工具，让你能够专注于构建产品并快速交付。

![Next.js Logo](https://github.com/vercel/next.js/blob/canary/readme.md#L4-L9)

来源: [readme.md](/readme.md#L4-L9), [docs/index.mdx](/docs/index.mdx#L9-L13)

## Next.js 的独特之处[](#nextjs-的独特之处)

Next.js 弥合了 React 组件模型与全栈应用程序需求之间的差距。它提供了开箱即用的生产级优化，包括服务端渲染、静态站点生成、基于文件的路由、API 路由和图像优化。该框架处理了构建工具、路由和性能优化的复杂性，同时保持了 React 吸引开发者的开发体验。

该框架的理念围绕零配置默认值展开，这些默认值可以在需要时进行自定义。无论你是在构建小型个人项目还是企业级应用程序，Next.js 都能通过其模块化架构和全面的功能集随着你的需求进行扩展。

来源: [readme.md](/readme.md#L4-L9), [docs/index.mdx](/docs/index.mdx#L9-L13)

## 核心架构[](#核心架构)

Next.js 遵循模块化 monorepo 架构，其中不同的包服务于特定目的。主要的 `next` 包包含框架核心，而支持包则处理专门的功能，如工具、检查和应用程序引导。

Syntax error in textmermaid version 11.6.0

该架构展示了 Next.js 对开发体验和性能的双重承诺。基于 Rust 的组件（Turbopack 和 next-swc）与纯 JavaScript 替代方案相比，提供了显著更快的构建时间和热模块替换，而模块化的包结构则使不同关注点能够独立演进。

来源: [package.json](/package.json#L8-L9), [packages/next/package.json](/packages/next/package.json#L4-L6), [turbopack/](/turbopack/), [crates/](/crates/)

## 双路由系统[](#双路由系统)

Next.js 提供了两种截然不同的路由系统，每种系统都针对不同的用例和 React 功能进行了优化：

| 特性 | App Router | Pages Router |
| --- | --- | --- |
| React 版本 | React canary 版本（包含稳定的 React 19 更改） | 项目已安装的 React 版本 |
| 服务端组件 | 完全支持 | 不支持 |
| 流式传输 | 原生支持 | 有限支持 |
| 文件约定 | `app/` 目录 | `pages/` 目录 |
| 成熟度 | 较新，积极开发中 | 稳定，经过实战检验 |
| 用例 | 现代 React 应用程序 | 遗留应用程序，渐进式迁移 |

App Router 代表了 Next.js 的未来方向，利用 React Server Components 实现最佳性能和开发体验。Pages Router 仍然完全支持并获得改进，确保现有应用程序的向后兼容性。

来源: [docs/index.mdx](/docs/index.mdx#L21-L39)

## 项目结构[](#项目结构)

典型的 Next.js 项目遵循清晰的、基于约定的结构，按关注点组织代码：

Copy code

```
project-root/
├── app/                    │   ├── layout.tsx         # 根布局组件
│   ├── page.tsx           # 首页
│   ├── about/             # 路由段
│   │   └── page.tsx
│   └── api/               # API 路由
│       └── hello/
│           └── route.ts
├── public/                # 静态资源
├── next.config.ts         # Next.js 配置
├── package.json           # 依赖项
└── tsconfig.json          # TypeScript 配置
```

这种结构展示了 Next.js 基于文件系统的路由，其中文件和文件夹自动成为应用程序路由。`app/` 目录使用 App Router 约定，而如果选择使用 `pages/`，则会遵循 Pages Router 约定。

来源: [examples/hello-world/](/examples/hello-world/), [examples/hello-world/app/page.tsx](/examples/hello-world/app/page.tsx#L1-L4)

## 主要功能概述[](#主要功能概述)

Next.js 包含生产级功能，这些功能通常需要大量的配置和集成工作：

### 渲染策略[](#渲染策略)

-   **Server-Side Rendering (SSR)**: 在每次请求时生成 HTML 以提供动态内容
-   **Static Site Generation (SSG)**: 在构建时构建静态 HTML 以获得最大性能
-   **Incremental Static Regeneration (ISR)**: 在构建后更新静态内容而无需完全重新构建
-   **Client-Side Rendering**: 使用 React 组件实现交互式 UI 元素

### 性能优化[](#性能优化)

-   **Automatic Code Splitting**: 仅加载每条路由所需的 JavaScript
-   **Image Optimization**: 自动调整大小、格式转换和延迟加载
-   **Font Optimization**: 自动字体子集化和优化
-   **Prefetching**: 智能预加载链接页面

### 开发体验[](#开发体验)

-   **Hot Module Replacement**: 无需刷新页面即可即时查看更改
-   **Fast Refresh**: 在更新期间保留组件状态
-   **TypeScript Support**: 一流的 TypeScript 集成
-   **API Routes**: 在同一项目中构建 API 端点

来源: [packages/next/src/server/](/packages/next/src/server/), [packages/next/src/client/](/packages/next/src/client/)

## 入门选项[](#入门选项)

Next.js 根据你的经验水平和项目要求提供多个入口点：

| 方法 | 命令 | 最适合 |
| --- | --- | --- |
| 交互式设置 | `npx create-next-app@latest` | 初学者，交互式配置 |
| 示例模板 | `npx create-next-app --example <name>` | 从生产示例学习 |
| 手动设置 | `npm install next react react-dom` | 高级用户，自定义要求 |
| TypeScript | 在 create-next-app 中使用 TypeScript 选项 | 需要类型安全的项目 |

该框架包含广泛的示例，涵盖常见模式和集成。仓库中有超过 200 个示例应用程序，你可以找到从基本设置到与数据库、身份验证系统和第三方服务复杂集成的所有内容的起点。

来源: [examples/](/examples/), [packages/create-next-app/package.json](/packages/create-next-app/package.json#L10-L14), [examples/hello-world/README.md](/examples/hello-world/README.md#L11-L26)

## 生态系统和社区[](#生态系统和社区)

Next.js 拥有一个充满活力的工具、集成和社区贡献生态系统：

-   **官方包**: ESLint 配置、打包分析器、MDX 支持
-   **社区集成**: 涵盖每个主要数据库、身份验证提供程序和 UI 库的示例
-   **学习资源**: 官方文档、交互式课程和社区教程
-   **企业支持**: 通过 Vercel 提供专业支持

该框架的开源性质鼓励社区贡献，并通过 GitHub Discussions 和贡献流程提供了明确的参与指南。维护者为有兴趣为框架本身做出贡献的新手提供了精心挑选的“good first issues”。

来源: [readme.md](/readme.md#L21-L24), [readme.md](/readme.md#L26-L30), [contributing.md](/contributing.md)

## 先决条件[](#先决条件)

在深入研究 Next.js 之前，熟悉 Web 开发基础知识将增强你的学习体验：

-   **HTML**: 理解文档结构和语义
-   **CSS**: 样式基础和布局概念
-   **JavaScript**: ES6+ 语法、async/await 和模块系统
-   **React**: 组件、hooks 和状态管理概念

如果你是 React 新手或需要复习，在处理 Next.js 特定概念之前先从 React Foundations 课程开始，将提供坚实的基础。已经掌握 React 基础知识将使学习曲线显著平缓。

来源: [docs/01-app/01-getting-started/index.mdx](/docs/01-app/01-getting-started/index.mdx#L10-L21)

## 后续步骤[](#后续步骤)

既然你了解了 Next.js 的架构和功能，以下是推荐的学习进阶路径：

1.  **快速开始**: 立即通过 [快速开始](/vercel/next.js/2-quick-start) 动手创建你的第一个应用程序
2.  **安装方法**: 了解 [安装方法](/vercel/next.js/3-installation-methods-npm-yarn-pnpm) 以适应不同的工作流程
3.  **项目设置**: 学习如何通过 [create-next-app 创建新项目](/vercel/next.js/4-creating-a-new-project-with-create-next-app) 以获得生产级配置
4.  **环境配置**: 掌握 [环境配置](/vercel/next.js/5-environment-configuration) 以管理不同的部署环境

完成入门部分后，探索 [框架架构概述](/vercel/next.js/9-framework-architecture-overview) 以深入了解 Next.js 底层的工作原理。

划线

写想法

提问

分享

[快速开始](/vercel/next.js/2-quick-start)

在Github README中添加Zread徽章添加徽章

#### 来源

概述

-   readme.md

-   ### docs

    -   index.mdx

    -   ### 01-app/01-getting-started

        -   index.mdx



-   package.json

-   ### packages

    -   ### next

        -   package.json

        -   ### src

            -   ### server

            -   ### client



    -   ### create-next-app

        -   package.json



-   ### turbopack

-   ### crates

-   ### examples/hello-world

    -   ### app

        -   page.tsx


    -   README.md


-   contributing.md


Ask AI

提问任何有关此仓库的问题

回答由AI生成，可能包含错误。

Source Code

概述 | vercel/next.js | Zread