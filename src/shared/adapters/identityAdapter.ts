import type { IdentityVM, UserRole } from "@/shared/models/identity";

/**
 * 将后端返回的账号信息适配为前端使用的 IdentityVM。
 *
 * 这里的字段命名基于推测：
 * - 用户信息: { id, role, banReason }
 * 后续可根据真实接口字段调整映射逻辑。
 */
export function toIdentityVM(raw: any): IdentityVM {
  const role: UserRole =
    raw?.token || raw?.isLoggedIn
      ? "user"
      : "guest";

  return {
    role,
    rejectReason: raw?.rejectReason ?? undefined,
    freezeReason: raw?.freezeReason ?? raw?.banReason ?? undefined,
  };
}

