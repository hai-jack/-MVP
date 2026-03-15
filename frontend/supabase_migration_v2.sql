-- ============================================
-- PawHome 增量数据库改造与安全加固 (V2)
-- 包含修改字段、强化约束和 Storage RLS 策略
-- ============================================

-- 1. 更新 pets 表的字段和状态机约束
ALTER TABLE public.pets 
ADD COLUMN IF NOT EXISTS province text,
ADD COLUMN IF NOT EXISTS city text,
ADD COLUMN IF NOT EXISTS contact_method text,
ADD COLUMN IF NOT EXISTS contact_phone text;

-- 动态查找并删除 pets 表上的旧 status 约束
DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT conname 
    FROM pg_constraint 
    WHERE conrelid = 'public.pets'::regclass AND contype = 'c' AND pg_get_constraintdef(oid) LIKE '%status%'
  LOOP
    EXECUTE 'ALTER TABLE public.pets DROP CONSTRAINT ' || quote_ident(rec.conname);
  END LOOP;
END $$;

-- 增加新的五层状态机约束
ALTER TABLE public.pets ADD CONSTRAINT pets_status_check CHECK (status IN ('available','applying','reserved','adopted','archived'));

-- 2. 领养申请增加防并发刷单唯一约束
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'adoption_applications_unique_pet_applicant'
  ) THEN
    ALTER TABLE public.adoption_applications 
    ADD CONSTRAINT adoption_applications_unique_pet_applicant UNIQUE (pet_id, applicant_id);
  END IF;
END $$;


-- 3. 通知表增加实体溯源追踪能力
ALTER TABLE public.notifications
ADD COLUMN IF NOT EXISTS actor_id uuid REFERENCES public.users(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS entity_type text,
ADD COLUMN IF NOT EXISTS entity_id text;


-- 4. 存储桶安全策略优化 (精细化控制 pet-photos 下的读写)

-- 如果此前不存在 pet-photos 存储桶，先把它建出来
INSERT INTO storage.buckets (id, name, public) 
VALUES ('pet-photos', 'pet-photos', true)
ON CONFLICT (id) DO NOTHING;

-- a. 公开读策略 (任何人都可以查看宠物照片)
DROP POLICY IF EXISTS "Public can view pet photos" ON storage.objects;
CREATE POLICY "Public can view pet photos" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'pet-photos');

-- b. 认证用户基于拥有者鉴权的写策略 (auth.uid() == foldername)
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
