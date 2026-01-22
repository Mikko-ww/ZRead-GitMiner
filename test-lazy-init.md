---
title: facebook&react
github_url: https://github.com/facebook/react
zread_url: https://zread.ai/facebook/react
scraped_at: 2026-01-22T07:09:09.000Z
updated_at: 2026-01-22T07:09:09.000Z
---

-   [探索](/)
-   [趋势](/trending)
-   [私有仓库](/private/repo)
-   [订阅](/subscription)
-   [收藏夹](/library)


[反馈](https://zhipu-ai.feishu.cn/share/base/form/shrcnXmraOhHVJFsaJIGLe8t9Nd)

[](https://x.com/Zread_ai)[](https://discord.gg/T2XzFHRedn)

facebook/react

⌘K

Ask AI

-   [![Coding Plan](/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fcoding-plan.a27ad16d.png&w=256&q=75)](https://zhipuaishengchan.datasink.sensorsdata.cn/t/6h)
-   Toggle theme

-   分享
-   登录

上次索引:[2026 年 01 月 16 日](https://github.com/facebook/react/tree/db71391c5c70dc113560d1c23d0b6548604d827f)

最新仓库

入门指南

[概述](/facebook/react/1-overview "概述")[快速开始](/facebook/react/2-quick-start "快速开始")[安装与设置](/facebook/react/3-installation-and-setup "安装与设置")[核心概念](/facebook/react/4-core-concepts "核心概念")

动态

[最新更新](/facebook/react/5-latest-updates "最新更新")[问题与反馈](/facebook/react/6-issues-and-feedbacks "问题与反馈")[关于贡献者](/facebook/react/7-about-contributors "关于贡献者")

深入解析

[React Hooks 实现](/facebook/react/8-react-hooks-implementation "React Hooks 实现")[协调引擎](/facebook/react/10-reconciliation-engine "协调引擎")

### 调度器与并发渲染

[基于优先级的任务调度](/facebook/react/11-priority-based-task-scheduling "基于优先级的任务调度")[并发特性](/facebook/react/12-concurrent-features "并发特性")[过渡与 Suspense](/facebook/react/13-transitions-and-suspense "过渡与 Suspense")

[React DOM 集成](/facebook/react/14-react-dom-integration "React DOM 集成")

### 服务端渲染

[服务端组件](/facebook/react/15-server-components "服务端组件")[水合与流式传输](/facebook/react/16-hydration-and-streaming "水合与流式传输")

### React 编译器

[自动记忆化](/facebook/react/17-automatic-memoization "自动记忆化")[编译器运行时](/facebook/react/18-compiler-runtime "编译器运行时")

[组件模型](/facebook/react/19-component-models "组件模型")[JSX 与运行时转换](/facebook/react/20-jsx-and-runtime-transformations "JSX 与运行时转换")[错误边界与错误处理](/facebook/react/21-error-boundaries-and-error-handling "错误边界与错误处理")

### 性能优化

[Effect 调度](/facebook/react/23-effect-scheduling "Effect 调度")[视图过渡](/facebook/react/24-view-transitions "视图过渡")

入门指南

# 概述[报告问题](https://zhipu-ai.feishu.cn/share/base/form/shrcnINAJouU6SiDAHXY9N0WHAJ?prefill_Which+article+are+you+referring+to%3F+%28URL+to+the+article%29=https://zread.ai/facebook/react)

9 分钟等级: 入门

React 是一个用于构建用户界面的 JavaScript 库，它通过声明式、基于组件的方式使开发者能够创建交互式 UI。该仓库代表了 React 的核心实现，采用模块化架构，将平台无关逻辑与平台特定渲染的关注点分离。这个 monorepo 包含了理解和扩展 React 功能所需的所有构建块，从核心协调引擎到浏览器特定的 DOM 集成。

来源：[README.md](README.md#L1-L10)

## 架构概览[](#架构概览)

React 的架构遵循**分层设计**，其中核心渲染逻辑（react 和 react-reconciler）保持平台无关，而平台特定渲染器（react-dom、react-native-renderer）将 React 桥接到不同环境。**scheduler** 包管理任务优先级和并发执行，而 **compiler** 包通过 React Compiler 系统提供自动优化。

协调器在 `react-reconciler` 中实现，包含 **Fiber 架构**——这是 React 的虚拟 DOM 实现，支持增量渲染、优先级更新以及 Suspense 和转换等并发特性。调度器与协调器协同工作，根据优先级确定更新的处理时机和方式。

Syntax error in textmermaid version 11.6.0

来源：[packages/react-reconciler/src/ReactFiberWorkLoop.js](packages/react-reconciler/src/ReactFiberWorkLoop.js#L1-L100), [packages/scheduler/src/forks/Scheduler.js](packages/scheduler/src/forks/Scheduler.js#L1-L100), [packages/react-dom/client.js](packages/react-dom/client.js#L1-L11)

## 仓库结构[](#仓库结构)

该仓库组织为 monorepo，包含多个 npm 包，每个包在 React 生态系统中服务于特定目的。**packages/** 目录包含核心包，而 **compiler/** 包含 React Compiler 实现及其工具链。

![Repository Structure](https://github.com/facebook/react/blob/main/packages?raw=true)

| 目录 | 目的 | 主要内容 |
| --- | --- | --- |
| **packages/react** | 核心 React API | Hooks API（useState、useEffect）、Context API、组件定义 |
| **packages/react-dom** | 浏览器渲染器 | createRoot、hydrateRoot、服务端渲染工具 |
| **packages/react-reconciler** | 核心协调引擎 | Fiber 实现、工作循环、提交阶段、effect 调度 |
| **packages/scheduler** | 任务调度器 | 基于优先级的调度、时间分片、并发模式支持 |
| **packages/shared** | 共享工具 | 类型定义、React 符号、错误处理工具 |
| **compiler/** | React Compiler | 自动优化、ESLint 插件、开发工具 |

来源：[README.md](README.md#L1-L10), [compiler/README.md](compiler/README.md#L1-L7)

## 核心包详解[](#核心包详解)

### react 包[](#react-包)

**react** 包包含开发者直接使用的公共 API。它提供如 `useState`、`useEffect`、`useTransition` 和 `useDeferredValue` 等 hooks，用于在函数组件中管理状态和副作用。该包通过调度器模式将工作委托给协调器，允许不同渲染器（DOM、Native 等）提供这些 API 的各自实现。

这些 hooks 实现为轻量级包装器，解析当前调度器并委托给它。这种设计使 hooks 能够在不同渲染器间工作而无需重复代码。

来源：[packages/react/src/ReactHooks.js](packages/react/src/ReactHooks.js#L66-L101)

### react-reconciler 包[](#react-reconciler-包)

**react-reconciler** 包含 React 渲染系统的核心。它实现了 **Fiber 架构**，该架构支持：

-   **增量渲染**：将渲染工作分解为可在多帧中处理的工作单元
-   **优先级更新**：以高于后台工作的优先级处理用户交互
-   **并发特性**：支持 Suspense、转换和其他并发模式特性
-   **Effect 调度**：管理 effect 的生命周期（变更前、变更、布局、被动阶段）

`ReactFiberWorkLoop.js` 中的工作循环协调渲染过程，包括 begin work（计算组件输出）、complete work（准备 effects）和提交阶段（将变更应用到宿主环境）。

来源：[packages/react-reconciler/src/ReactFiberWorkLoop.js](packages/react-reconciler/src/ReactFiberWorkLoop.js#L1070-L1260)

### scheduler 包[](#scheduler-包)

**scheduler** 包实现了基于优先级的任务调度器，使 React 能够：

-   **优先处理用户交互**（点击、输入）而非后台工作
-   **实现时间分片**：将长时间运行的任务分解为较小块以保持响应性
-   **支持并发模式**：允许 React 根据优先级暂停和恢复工作

调度器维护两个任务队列（用于立即工作的任务队列、用于延迟工作的定时器队列），并使用最小堆数据结构进行高效的任务管理。

来源：[packages/scheduler/src/forks/Scheduler.js](packages/scheduler/src/forks/Scheduler.js#L40-L70)

### react-dom 包[](#react-dom-包)

**react-dom** 包提供 React 的浏览器特定实现。它将平台无关的协调器与 DOM API 桥接，处理 DOM 节点创建、更新、事件处理和水合（服务端渲染支持）。

客户端 API 通过 `client.js` 导出，它公开 `createRoot` 和 `hydrateRoot` 作为在浏览器中创建 React 根的入口点。

来源：[packages/react-dom/client.js](packages/react-dom/client.js#L1-L11)

### Compiler 包[](#compiler-包)

**compiler** 目录包含 React Compiler——一个构建时优化系统，它能够：

-   **自动记忆化**基于依赖跟踪的组件和 hooks
-   **验证 React 规则**以捕获可能导致 bug 的常见模式
-   **生成优化代码**以减少不必要的重新渲染

该编译器作为独立包实现，拥有自己的生态系统，包括 Babel 插件、ESLint 插件和健康检查工具。

来源：[compiler/README.md](compiler/README.md#L1-L7)

## 核心概念[](#核心概念)

### 声明式编程[](#声明式编程)

React 使用**声明式编程模型**，你描述基于状态的 UI 应该是什么样子，而不是命令式地操作 DOM。这使代码更具可预测性且更易于调试，因为你无需在多个位置跟踪状态变化。

### 基于组件的架构[](#基于组件的架构)

React 鼓励构建**封装组件**，这些组件管理自己的状态并可组合在一起构建复杂 UI。组件可以是函数式的（使用 hooks）或基于类的（遗留模式）。

### 一次学习，随处编写[](#一次学习随处编写)

React 的平台无关设计允许你在不同平台——Web 浏览器（react-dom）、移动端（react-native-renderer）和 canvas/SVG（react-art）——使用相同的概念和模式。

来源：[README.md](README.md#L1-L10)

## 快速开始[](#快速开始)

要有效探索该仓库：

1.  **从 [快速开始](/facebook/react/2-quick-start) 开始**，获得基本概念的实践经验
2.  **继续阅读 [安装和设置](/facebook/react/3-installation-and-setup)** 以了解构建系统
3.  **学习 [核心概念](/facebook/react/4-core-concepts)** 以理解组件、状态和 props
4.  **深入研究 [React Hooks 实现](/facebook/react/8-react-hooks-implementation)** 以理解 hooks 的内部工作原理
5.  **研读 [Fiber 架构](/facebook/react/9-fiber-architecture)** 以理解核心渲染算法
6.  **探索 [调度器和并发渲染](/facebook/react/11-priority-based-task-scheduling)** 以理解任务优先级

`packages/react-reconciler/src/ReactFiberWorkLoop.js` 文件是理解 React 渲染工作循环的入口点——它包含 `renderRootConcurrent` 和 `renderRootSync` 函数，这些函数协调整个渲染过程。

## 可视化项目表示[](#可视化项目表示)

该仓库的模块化架构实现了清晰的关注点分离，允许 React 的不同部分独立演进。**fixtures/** 目录包含各种功能的测试用例，如并发渲染、SSR 和开发工具，提供了系统不同部分如何协同工作的具体示例。

**scripts/** 目录包含构建、检查和开发工具脚本，支持所有包的开发工作流。

![React Repository](https://github.com/facebook/react?raw=true)

划线

写想法

提问

分享

[快速开始](/facebook/react/2-quick-start)

在Github README中添加Zread徽章添加徽章

#### 来源

概述

-   README.md

-   ### packages

    -   ### react-reconciler/src

        -   ReactFiberWorkLoop.js


    -   ### scheduler/src/forks

        -   Scheduler.js


    -   ### react-dom

        -   client.js


    -   ### react/src

        -   ReactHooks.js



-   ### compiler

    -   README.md



Ask AI

提问任何有关此仓库的问题

回答由AI生成，可能包含错误。

Source Code

概述 | facebook/react | Zread