-- ============================================
-- PawHome 宠物领养平台 — 数据库迁移脚本
-- 在 Supabase SQL Editor 中一次性执行
-- ============================================

-- 1. users: 用户扩展信息
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user','publisher','admin')),
  phone text,
  bio text,
  created_at timestamptz default now()
);
alter table public.users enable row level security;
create policy "Anyone can view profiles" on public.users for select using (true);
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);
create policy "Auto-insert on signup" on public.users for insert with check (auth.uid() = id);

-- 2. pets: 宠物信息
create table public.pets (
  id uuid primary key default gen_random_uuid(),
  publisher_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  species text not null check (species in ('dog','cat','rabbit','bird','other')),
  breed text,
  age_months int,
  gender text check (gender in ('male','female','unknown')),
  size text check (size in ('small','medium','large')),
  color text,
  location text,
  description text,
  health_status text,
  vaccinated boolean default false,
  neutered boolean default false,
  photos text[] default '{}',
  status text not null default 'available' check (status in ('available','pending','adopted')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.pets enable row level security;
create policy "Anyone can view available pets" on public.pets for select using (status = 'available' or publisher_id = auth.uid());
create policy "Publishers can insert pets" on public.pets for insert with check (auth.uid() = publisher_id);
create policy "Publishers can update own pets" on public.pets for update using (auth.uid() = publisher_id);
create policy "Publishers can delete own pets" on public.pets for delete using (auth.uid() = publisher_id);

-- 3. adoption_applications: 领养申请
create table public.adoption_applications (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  applicant_id uuid not null references public.users(id) on delete cascade,
  publisher_id uuid not null references public.users(id),
  status text not null default 'pending' check (status in ('pending','approved','rejected','withdrawn')),
  living_situation text,
  has_other_pets boolean,
  experience text,
  reason text,
  message text,
  reviewer_note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.adoption_applications enable row level security;
create policy "Applicants see own applications" on public.adoption_applications for select using (auth.uid() = applicant_id or auth.uid() = publisher_id);
create policy "Users can apply" on public.adoption_applications for insert with check (auth.uid() = applicant_id);
create policy "Applicant can withdraw" on public.adoption_applications for update using (auth.uid() = applicant_id and status = 'pending');
create policy "Publisher can review" on public.adoption_applications for update using (auth.uid() = publisher_id);

-- 4. favorites: 收藏记录
create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  pet_id uuid not null references public.pets(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, pet_id)
);
alter table public.favorites enable row level security;
create policy "Users manage own favorites" on public.favorites for all using (auth.uid() = user_id);

-- 5. notifications: 站内通知
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  related_id uuid,
  is_read boolean default false,
  created_at timestamptz default now()
);
alter table public.notifications enable row level security;
create policy "Users see own notifications" on public.notifications for all using (auth.uid() = user_id);

-- ============================================
-- Storage Bucket (需要在 Storage 页面手动创建)
-- 名称: pet-photos
-- 公开: 是 (Public bucket)
-- ============================================
