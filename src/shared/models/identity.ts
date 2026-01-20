/**
 * 身份 ViewModel
 * 说明：这是前端与后端之间的"身份合同"在前端的模型表达。
 * 注意：不要在业务代码里直接写死字符串，统一引用这里的类型和值。
 */

export type UserRole = "guest" | "user";

export interface IdentityVM {
  /** 当前角色：游客 / 普通用户 */
  role: UserRole;

  /** 审核拒绝原因（可选） */
  rejectReason?: string;

  /** 冻结原因（可选） */
  freezeReason?: string;
}

