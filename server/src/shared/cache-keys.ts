export const CacheKeys = {
  guest: {
    magicLink: (token: string) => `guest:magic:${token}`,
    session: (guestId: string) => `guest:session:${guestId}`,
  },

  auth: {
    refreshToken: (userId: string) => `auth:refresh:${userId}`,
    resetToken: (token: string) => `auth:reset:${token}`,
  },

  rateLimit: {
    ip: (ip: string) => `rl:ip:${ip}`,
    user: (userId: string) => `rl:user:${userId}`,
  },

  interview: {
    introQuestion: (sessionId: string) => `interview:intro:${sessionId}`,
    session: (sessionId: string) => `interview:session:${sessionId}`,
    lock: (email: string) => `interview:lock:${email}`,
  },
} as const;
