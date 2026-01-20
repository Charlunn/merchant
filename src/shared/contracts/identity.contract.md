# 身份合同（Identity Contract）

版本：v1

## 1. 目的

定义前端在所有页面、组件中使用的"当前身份"统一模型，确保：

- 用户端、公用组件对"身份"的理解一致；
- 后端接口可以按此合同提供数据，前端通过适配层转换到 ViewModel。

## 2. 字段定义

```ts
type UserRole = "guest" | "user";

interface IdentityVM {
  role: UserRole;
  rejectReason?: string;
  freezeReason?: string;
}
```

## 3. 说明

- `role`：
  - `guest`：未登录；
  - `user`：已登录普通用户。

## 4. 演进策略

- 后续如需增加字段，应以**可选字段**方式扩展，保持向后兼容；
- 如需调整 `UserRole` 枚举，需：
  1. 标记旧值为 deprecated；
  2. 前后端同时支持一段迁移期；
  3. 在 v2 合同中给出完整说明。
