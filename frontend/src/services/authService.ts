import { movieNightSupabase } from "@/lib/movienightSupabase";

export type { PublicAvatar } from "@movienighthq/supabase";

export const {
  loginUser,
  logoutUser,
  listPublicAvatars,
  updateUserAvatar,
  signupUserStep1,
  verifySignupOtp,
  requestPasswordResetOtp,
  verifyRecoveryOtp,
  updateRecoveredPassword,
} = movieNightSupabase.auth;
