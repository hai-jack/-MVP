"use server";

import { createClient } from "@/lib/supabase/server";
import type { PetFilters } from "@/types/database";

export async function getPets(filters?: PetFilters, page = 1, limit = 12) {
  const supabase = await createClient();
  let query = supabase
    .from("pets")
    .select("*, publisher:users!publisher_id(id, full_name, avatar_url)", {
      count: "exact",
    })
    .eq("status", "available")
    .order("created_at", { ascending: false });

  if (filters?.species) {
    query = query.eq("species", filters.species);
  }
  if (filters?.gender) {
    query = query.eq("gender", filters.gender);
  }
  if (filters?.size) {
    query = query.eq("size", filters.size);
  }
  if (filters?.location) {
    query = query.ilike("location", `%${filters.location}%`);
  }
  if (filters?.search) {
    query = query.or(
      `name.ilike.%${filters.search}%,breed.ilike.%${filters.search}%,description.ilike.%${filters.search}%`
    );
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;


  if (error) return { error: error.message, data: [], count: 0 };
  return { data: data || [], count: count || 0, error: null };
}

export async function getPetById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pets")
    .select("*, publisher:users!publisher_id(id, full_name, avatar_url, phone)")
    .eq("id", id)
    .single();

  if (error) return { error: error.message, data: null };
  return { data, error: null };
}

export async function createPet(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录" };

  const photos: string[] = [];
  const photoFiles = formData.getAll("photos") as File[];

  for (const file of photoFiles) {
    if (file.size > 0) {
      const ext = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("pet-photos")
        .upload(fileName, file);

      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from("pet-photos")
          .getPublicUrl(fileName);
        photos.push(urlData.publicUrl);
      }
    }
  }

  const petData = {
    publisher_id: user.id,
    name: formData.get("name") as string,
    species: formData.get("species") as string,
    breed: (formData.get("breed") as string) || null,
    age_months: formData.get("age_months")
      ? parseInt(formData.get("age_months") as string)
      : null,
    gender: (formData.get("gender") as string) || null,
    size: (formData.get("size") as string) || null,
    color: (formData.get("color") as string) || null,
    location: (formData.get("location") as string) || null,
    description: (formData.get("description") as string) || null,
    health_status: (formData.get("health_status") as string) || null,
    vaccinated: formData.get("vaccinated") === "true",
    neutered: formData.get("neutered") === "true",
    photos,
  };

  const { data, error } = await supabase
    .from("pets")
    .insert(petData)
    .select()
    .single();

  if (error) return { error: error.message, data: null };
  return { data, error: null };
}

export async function updatePet(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录" };

  const updates: Record<string, unknown> = {
    name: formData.get("name"),
    species: formData.get("species"),
    breed: formData.get("breed") || null,
    age_months: formData.get("age_months")
      ? parseInt(formData.get("age_months") as string)
      : null,
    gender: formData.get("gender") || null,
    size: formData.get("size") || null,
    color: formData.get("color") || null,
    location: formData.get("location") || null,
    description: formData.get("description") || null,
    health_status: formData.get("health_status") || null,
    vaccinated: formData.get("vaccinated") === "true",
    neutered: formData.get("neutered") === "true",
    status: formData.get("status") || "available",
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("pets")
    .update(updates)
    .eq("id", id)
    .eq("publisher_id", user.id);

  if (error) return { error: error.message };
  return { success: true, error: null };
}

export async function deletePet(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录" };

  const { error } = await supabase
    .from("pets")
    .delete()
    .eq("id", id)
    .eq("publisher_id", user.id);

  if (error) return { error: error.message };
  return { success: true, error: null };
}

export async function getMyPets() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录", data: [] };

  const { data, error } = await supabase
    .from("pets")
    .select("*")
    .eq("publisher_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message, data: [] };
  return { data: data || [], error: null };
}
