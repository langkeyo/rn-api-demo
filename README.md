# RN API Demo

一个基于 React Native CLI 的练习项目，实现了 Todo 列表的接口请求、加载/错误状态处理、重试、下拉刷新与请求取消。

## 功能说明

- 首次进入自动请求 Todo 数据
- 加载中状态展示（`ActivityIndicator`）
- 请求失败状态展示 + 点击重试
- 列表渲染（`FlatList`）
- 下拉刷新（`onRefresh` + `refreshing`）
- 请求取消（`AbortController`），避免无效请求回写

## 技术点

- `useState` 管理页面状态（`loadState`、`todos`、`errorMsg`、`refreshing`）
- `useEffect` 处理首屏请求与卸载清理
- `useRef` 持有请求控制器和并发锁
- TypeScript 类型约束（`TodoItem`、`LoadState`）

## 项目结构

```text
App.tsx
src/
    components/
    data/
    screens/
        HomeScreen.tsx
    types/
    utils/
```

## 本地运行

```bash
pnpm install
pnpm start
pnpm android
```

## 我在这个项目里学到了什么

- React Native CLI 项目的手动初始化思路
- 移动端接口列表页的完整状态流设计
- 如何通过 **AbortController** 处理请求取消与竞态问题
- 如何在严格的 Hooks/Lint 规则下写出稳定代码
