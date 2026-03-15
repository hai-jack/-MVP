export type UserRole = "user" | "publisher" | "admin";
export type PetSpecies = "dog" | "cat" | "rabbit" | "bird" | "other";
export type PetGender = "male" | "female" | "unknown";
export type PetSize = "small" | "medium" | "large";
export type PetStatus = "available" | "applying" | "reserved" | "adopted" | "archived";
export type ApplicationStatus = "pending" | "approved" | "rejected" | "withdrawn";

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  phone: string | null;
  bio: string | null;
  created_at: string;
}

export interface Pet {
  id: string;
  publisher_id: string;
  name: string;
  species: PetSpecies;
  breed: string | null;
  age_months: number | null;
  gender: PetGender | null;
  size: PetSize | null;
  color: string | null;
  location: string | null;
  province: string | null;
  city: string | null;
  contact_method: string | null;
  contact_phone: string | null;
  description: string | null;
  health_status: string | null;
  vaccinated: boolean;
  neutered: boolean;
  photos: string[];
  status: PetStatus;
  created_at: string;
  updated_at: string;
  // Joined fields
  publisher?: UserProfile;
}

export interface AdoptionApplication {
  id: string;
  pet_id: string;
  applicant_id: string;
  publisher_id: string;
  status: ApplicationStatus;
  living_situation: string | null;
  has_other_pets: boolean | null;
  experience: string | null;
  reason: string | null;
  message: string | null;
  reviewer_note: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  pet?: Pet;
  applicant?: UserProfile;
}

export interface Favorite {
  id: string;
  user_id: string;
  pet_id: string;
  created_at: string;
  pet?: Pet;
}

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string | null;
  entity_type: string | null;
  entity_id: string | null;
  type: string;
  title: string;
  body: string | null;
  related_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface PetFilters {
  species?: PetSpecies;
  gender?: PetGender;
  size?: PetSize;
  location?: string;
  search?: string;
}
