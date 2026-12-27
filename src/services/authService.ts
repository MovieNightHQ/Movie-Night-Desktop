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

export async function signupUserStep1(
  email: string,
  password: string,
  username: string
) {
  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: { data: { username, full_name: username } },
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
