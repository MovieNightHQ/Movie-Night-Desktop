import { supabaseClient } from "@/lib/supabase";

export async function loginUser(email: string, password: string) {
  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: error.message || "Login failed" };
    }

    return { user: data.user };
  } catch (err) {
    console.error("login error:", err);
    return { error: "Internal Server Error" };
  }
}

export async function logoutUser() {
  try {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      return { error: error.message };
    }
    return { success: true };
  } catch (err) {
    console.error("logout error:", err);
    return { error: "Internal Server Error" };
  }
}

export interface PublicAvatar {
  name: string;
  url: string;
}

const AVATAR_BUCKET = "avatars";
const AVATAR_FOLDER = "public_avatars";

export async function listPublicAvatars(): Promise<PublicAvatar[]> {
  try {
    const { data, error } = await supabaseClient.storage
      .from(AVATAR_BUCKET)
      .list(AVATAR_FOLDER, {
        limit: 100,
        sortBy: { column: "name", order: "asc" },
      });

    if (error || !data) {
      console.error("listPublicAvatars error:", error);
      return [];
    }

    return data
      .filter(
        (file) =>
          file.name &&
          !file.name.startsWith(".") &&
          /\.(png|jpe?g|webp|gif|svg)$/i.test(file.name),
      )
      .map((file) => {
        const path = `${AVATAR_FOLDER}/${file.name}`;
        const { data: pub } = supabaseClient.storage
          .from(AVATAR_BUCKET)
          .getPublicUrl(path);
        return { name: file.name, url: pub.publicUrl };
      });
  } catch (err) {
    console.error("listPublicAvatars exception:", err);
    return [];
  }
}

export async function updateUserAvatar(avatarUrl: string) {
  try {
    const { data, error } = await supabaseClient.auth.updateUser({
      data: { avatar_url: avatarUrl },
    });
    if (error) {
      return { error: error.message || "Could not update avatar" };
    }
    return { user: data.user };
  } catch (err) {
    console.error("updateUserAvatar error:", err);
    return { error: "Internal Server Error" };
  }
}

export async function signupUserStep1(
  email: string,
  password: string,
  username: string,
  avatarUrl?: string,
) {
  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          full_name: username,
          ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
        },
      },
    });

    if (error) {
      return { error: error.message || "Signup failed" };
    }

    return { message: "Signup initiated", data };
  } catch (err) {
    console.error("signup error:", err);
    return { error: "Internal Server Error" };
  }
}

export async function verifySignupOtp(email: string, verificationCode: string) {
  try {
    const { data, error } = await supabaseClient.auth.verifyOtp({
      email,
      token: verificationCode,
      type: "signup",
    });

    if (error) {
      return { error: error.message || "Verification failed" };
    }

    return { message: "Verified", data };
  } catch (err) {
    console.error("verify error:", err);
    return { error: "Internal Server Error" };
  }
}

export async function requestPasswordResetOtp(email: string) {
  try {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email);
    if (error) {
      return { error: error.message || "Could not send reset code" };
    }
    return { success: true };
  } catch (err) {
    console.error("password reset request error:", err);
    return { error: "Internal Server Error" };
  }
}

export async function verifyRecoveryOtp(email: string, token: string) {
  try {
    const { data, error } = await supabaseClient.auth.verifyOtp({
      email,
      token,
      type: "recovery",
    });
    if (error) {
      return { error: error.message || "Invalid or expired reset code" };
    }
    return { data };
  } catch (err) {
    console.error("recovery verify error:", err);
    return { error: "Internal Server Error" };
  }
}

export async function updateRecoveredPassword(newPassword: string) {
  try {
    const { error } = await supabaseClient.auth.updateUser({
      password: newPassword,
    });
    if (error) {
      return { error: error.message || "Could not update password" };
    }
    return { success: true };
  } catch (err) {
    console.error("update password error:", err);
    return { error: "Internal Server Error" };
  }
}
