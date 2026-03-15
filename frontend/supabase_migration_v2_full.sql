-- ============================================
-- PawHome 宠物领养平台 — 完整数据库迁移脚本 (V2)
-- 包含最新修复：新增字段、完善防重约束、强化 Storage RLS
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

-- 2. pets: 宠物信息 (V2修正)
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
  province text,          -- V2 新增
  city text,              -- V2 新增
  contact_method text,    -- V2 新增
  contact_phone text,     -- V2 新增
  description text,
  health_status text,
  vaccinated boolean default false,
  neutered boolean default false,
  photos text[] default '{}',
  -- V2：完善 5 种状态机
  status text not null default 'available' check (status in ('available','applying','reserved','adopted','archived')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.pets enable row level security;
-- V2: 申请中、保留中、已领养 也可以被公开看到，以便做展示。archived 只允许 publisher 看
create policy "Anyone can view public pets" on public.pets for select using (status in ('available','applying','reserved','adopted') or publisher_id = auth.uid());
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
  updated_at timestamptz default now(),
  -- V2: 防重复刷单约束
  constraint adoption_applications_unique_pet_applicant unique (pet_id, applicant_id)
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

-- 5. notifications: 站内通知 (V2修正)
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  -- V2：新增溯源
  actor_id uuid references public.users(id) on delete cascade,
  entity_type text,
  entity_id text,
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
-- Storage Bucket 配置 (V2 强隔离策略)
-- ============================================

INSERT INTO storage.buckets (id, name, public) 
VALUES ('pet-photos', 'pet-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view pet photos" ON storage.objects;
CREATE POLICY "Public can view pet photos" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'pet-photos');

-- 只允许用户写入/更新/删除 'pet-photos/自己的uid/...'
DROP POLICY IF EXISTS "Users can upload to their own folder" ON storage.objects;
CREATE POLICY "Users can upload to their own folder" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'pet-photos' AND 
  (auth.uid())::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can update their own folder" ON storage.objects;
CREATE POLICY "Users can update their own folder" ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'pet-photos' AND 
  (auth.uid())::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can delete from their own folder" ON storage.objects;
CREATE POLICY "Users can delete from their own folder" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'pet-photos' AND 
  (auth.uid())::text = (storage.foldername(name))[1]
);
