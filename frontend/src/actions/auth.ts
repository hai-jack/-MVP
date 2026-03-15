"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const EMAIL_DOMAIN = "@pawhome.local";

/**
 * 用户名+密码注册
 */
export async function signUp(formData: FormData) {
  const username = (formData.get("username") as string)?.trim();
  const password = formData.get("password") as string;
  const fullName = (formData.get("full_name") as string)?.trim() || username;

  if (!username || !password) {
    return { error: "用户名和密码不能为空" };
  }
  if (username.length < 3) {
    return { error: "用户名至少3个字符" };
  }
  if (password.length < 6) {
    return { error: "密码至少6个字符" };
  }

  const supabase = await createClient();
  const email = `${username}${EMAIL_DOMAIN}`;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, username },
    },
  });

  if (error) {
    if (error.message.includes("already registered")) {
      return { error: "该用户名已被注册" };
    }
    return { error: error.message };
  }

  // 创建用户资料
  if (data.user) {
    await supabase.from("users").upsert({
      id: data.user.id,
      full_name: fullName,
      role: "user",
    });
  }

  return { success: true };
}

/**
 * 用户名+密码登录
 */
export async function signIn(formData: FormData) {
  const username = (formData.get("username") as string)?.trim();
  const password = formData.get("password") as string;

  if (!username || !password) {
    return { error: "用户名和密码不能为空" };
  }

  const supabase = await createClient();
  const email = `${username}${EMAIL_DOMAIN}`;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "用户名或密码错误" };
  }

  return { success: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  return profile;
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录" };

  const updates = {
    full_name: formData.get("full_name") as string,
    phone: formData.get("phone") as string,
    bio: formData.get("bio") as string,
    role: formData.get("role") as string,
  };

  const { error } = await supabase
    .from("users")
    .update(updates)
    .eq("id", user.id);

  if (error) return { error: error.message };
  return { success: true };
}
