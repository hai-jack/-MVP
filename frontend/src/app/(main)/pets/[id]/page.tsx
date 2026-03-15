import React from "react";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
import { getPetById } from "@/actions/pets";
import { isFavorited } from "@/actions/favorites";
import { getCurrentUser } from "@/actions/auth";
import PetDetailClient from "./PetDetailClient";

export default async function PetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: pet, error } = await getPetById(id);

  if (error || !pet) {
    notFound();
  }

  const user = await getCurrentUser();
  const favorited = user ? await isFavorited(id) : false;

  return <PetDetailClient pet={pet} currentUser={user} initialFavorited={favorited} />;
}
