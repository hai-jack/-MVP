"use server";

import { createClient } from "@/lib/supabase/server";

export async function submitApplication(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录" };

  const applicationData = {
    pet_id: formData.get("pet_id") as string,
    applicant_id: user.id,
    publisher_id: formData.get("publisher_id") as string,
    living_situation: (formData.get("living_situation") as string) || null,
    has_other_pets: formData.get("has_other_pets") === "true",
    experience: (formData.get("experience") as string) || null,
    reason: (formData.get("reason") as string) || null,
    message: (formData.get("message") as string) || null,
  };

  const { data, error } = await supabase
    .from("adoption_applications")
    .insert(applicationData)
    .select()
    .single();

  if (error) return { error: error.message, data: null };

  // Create notification for publisher
  await supabase.from("notifications").insert({
    user_id: applicationData.publisher_id,
    type: "new_application",
    title: "新领养申请",
    body: "有人提交了领养申请，请前往管理面板查看。",
    related_id: data.id,
  });

  return { data, error: null };
}

export async function getMyApplications() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录", data: [] };

  const { data, error } = await supabase
    .from("adoption_applications")
    .select("*, pet:pets(id, name, photos, species, status)")
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message, data: [] };
  return { data: data || [], error: null };
}

export async function getApplicationsForPublisher() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录", data: [] };

  const { data, error } = await supabase
    .from("adoption_applications")
    .select(
      "*, pet:pets(id, name, photos, species), applicant:users!applicant_id(id, full_name, avatar_url, phone)"
    )
    .eq("publisher_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message, data: [] };
  return { data: data || [], error: null };
}

export async function reviewApplication(
  id: string,
  status: "approved" | "rejected",
  reviewerNote?: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录" };

  const { data: app, error: fetchError } = await supabase
    .from("adoption_applications")
    .select("applicant_id, pet_id")
    .eq("id", id)
    .eq("publisher_id", user.id)
    .single();

  if (fetchError) return { error: fetchError.message };

  const { error } = await supabase
    .from("adoption_applications")
    .update({
      status,
      reviewer_note: reviewerNote || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("publisher_id", user.id);

  if (error) return { error: error.message };

  // If approved, update pet status
  if (status === "approved") {
    await supabase
      .from("pets")
      .update({ status: "adopted", updated_at: new Date().toISOString() })
      .eq("id", app.pet_id);
  }

  // Notify applicant
  await supabase.from("notifications").insert({
    user_id: app.applicant_id,
    type: "application_reviewed",
    title: status === "approved" ? "🎉 申请已通过" : "申请未通过",
    body:
      status === "approved"
        ? "恭喜！您的领养申请已通过，请查看详情。"
        : `很遗憾，您的领养申请未通过。${reviewerNote ? `原因：${reviewerNote}` : ""}`,
    related_id: id,
  });

  return { success: true, error: null };
}

export async function withdrawApplication(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录" };

  const { error } = await supabase
    .from("adoption_applications")
    .update({
      status: "withdrawn",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("applicant_id", user.id)
    .eq("status", "pending");

  if (error) return { error: error.message };
  return { success: true, error: null };
}
