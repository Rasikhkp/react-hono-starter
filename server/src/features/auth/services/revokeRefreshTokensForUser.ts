import { db } from "@/db/database";

export async function revokeRefreshTokensForUser(userId: string) {
  await db
    .updateTable("refresh_tokens")
    .set({ isRevoked: 1 })
    .where("userId", "=", userId)
    .execute();
}
