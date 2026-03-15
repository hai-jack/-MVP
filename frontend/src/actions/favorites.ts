"use server";

import { createClient } from "@/lib/supabase/server";

export async function toggleFavorite(petId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录" };

  // Check if already favorited
  const { data: existing } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("pet_id", petId)
    .single();

  if (existing) {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("id", existing.id);
    if (error) return { error: error.message };
    return { favorited: false, error: null };
  } else {
    const { error } = await supabase.from("favorites").insert({
      user_id: user.id,
      pet_id: petId,
    });
    if (error) return { error: error.message };
    return { favorited: true, error: null };
  }
}

export async function getMyFavorites() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录", data: [] };

  const { data, error } = await supabase
    .from("favorites")
    .select("*, pet:pets(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message, data: [] };
  return { data: data || [], error: null };
}

export async function isFavorited(petId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("pet_id", petId)
    .single();

  return !!data;
}
