import { apiClient } from "@/lib/api/client"
import type { AuthUser } from "@/features/auth/types/auth"

export const profileService = {
  update(name: string) {
    return apiClient<AuthUser>("/users/me", {
      method: "PATCH",
      body: JSON.stringify({ name }),
    })
  },

  changePassword(currentPassword: string, newPassword: string) {
    return apiClient<void>("/users/me/password", {
      method: "POST",
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    })
  },
}
