# 宠物领养平台 MVP — 实施方案

本方案从零搭建现代化宠物领养平台，使用 Next.js 14 (App Router) + Tailwind CSS 3 作为前端，Supabase 作为后端基础设施。

---

## User Review Required

> [!IMPORTANT]
> **Supabase 邮箱验证必须关闭**：为了支持纯「用户名+密码」的免邮箱注册登录流程，必须在 Supabase 的 Authentication -> Providers -> Email 中关闭 "Confirm email"。

> [!WARNING]
> **MVP 功能边界**：「消息通知」仅实现站内简单通知（不含邮件/实时推送）；「成功案例」为静态展示区，不设独立 CMS。如需扩展请告知。

---

## 技术选型

| 层次 | 技术 | 版本 |
|---|---|---|
| 前端框架 | Next.js App Router | 14.2.x |
| 样式 | Tailwind CSS | 3.x |
| Supabase 客户端 | @supabase/ssr | latest |
| 类型安全 | TypeScript | 5.x |
| 动画 | framer-motion | latest |
| 图标 | lucide-react | latest |
| 图片轮播 | embla-carousel-react | latest |

---

## 提案变更

### 一、Supabase 基础设施

#### [NEW] 数据库表结构（共 5 张表 + RLS）

**users** — 用户扩展信息（关联 auth.users）
- `id`, `full_name`, `avatar_url`, `role`(user/publisher/admin), `phone`, `bio`, `created_at`
- RLS：所有人可读，仅本人可修改

**pets** — 宠物信息
- `id`, `publisher_id`, `name`, `species`, `breed`, `age_months`, `gender`, `size`, `color`, `location`, `description`, `health_status`, `vaccinated`, `neutered`, `photos[]`, `status`(available/pending/adopted), `created_at`, `updated_at`
- RLS：available 状态公开可读；仅发布者可增删改

**adoption_applications** — 领养申请
- `id`, `pet_id`, `applicant_id`, `publisher_id`, `status`(pending/approved/rejected/withdrawn), `living_situation`, `has_other_pets`, `experience`, `reason`, `message`, `reviewer_note`, `created_at`, `updated_at`
- RLS：申请者/发布者各自只能看自己相关的申请

**favorites** — 收藏记录
- `id`, `user_id`, `pet_id`, `created_at`，UNIQUE(user_id, pet_id)
- RLS：用户只能管理自己的收藏

**notifications** — 站内通知
- `id`, `user_id`, `type`, `title`, `body`, `related_id`, `is_read`, `created_at`
- RLS：用户只能访问自己的通知

**Storage Bucket**：`pet-photos`（公开读，认证用户可写，单文件 ≤ 5MB）

---

### 二、Next.js 前端（`/frontend` 目录）

#### [NEW] 目录结构

```
frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/login/page.tsx        # OAuth 登录
│   │   ├── (main)/
│   │   │   ├── layout.tsx               # 主布局（Header+Footer）
│   │   │   ├── page.tsx                 # 首页
│   │   │   ├── pets/page.tsx            # 宠物列表（筛选+搜索）
│   │   │   ├── pets/[id]/page.tsx       # 宠物详情（轮播+申请）
│   │   │   ├── pets/new/page.tsx        # 发布宠物 [Publisher]
│   │   │   ├── profile/page.tsx         # 个人中心
│   │   │   ├── applications/page.tsx    # 我的申请
│   │   │   └── dashboard/page.tsx       # 发布者仪表板
│   │   └── auth/callback/route.ts       # OAuth 回调
│   ├── actions/                         # Server Actions（业务逻辑层）
│   │   ├── auth.ts
│   │   ├── pets.ts
│   │   ├── applications.ts
│   │   ├── favorites.ts
│   │   └── notifications.ts
│   ├── components/
│   │   ├── ui/（Button, Card, Badge, Input, Modal）
│   │   ├── pet/（PetCard, PetFilters, PetCarousel, AdoptionForm）
│   │   ├── layout/（Header, Footer）
│   │   └── shared/（NotificationBell, FavoriteButton）
│   ├── lib/supabase/（client.ts, server.ts, middleware.ts）
│   └── types/database.ts                # Supabase 生成类型
├── middleware.ts
├── .env.example
└── tailwind.config.ts
```

#### 页面功能对照表

| 路由 | 功能 | 访问权限 |
|---|---|---|
| `/` | Hero + 精选宠物 + 成功案例 | 公开 |
| `/pets` | 列表 + 筛选 + 搜索 | 公开 |
| `/pets/[id]` | 详情 + 照片轮播 + 申请入口 | 公开（申请需登录）|
| `/pets/new` | 多图上传 + 信息填写 | Publisher |
| `/auth/login` | Google / GitHub OAuth | 未登录 |
| `/profile` | 编辑个人信息 + 切换角色 | 已登录 |
| `/applications` | 我的领养申请列表 | 已登录 |
| `/dashboard` | 管理宠物 + 审核申请 | Publisher |

#### UI 页面风格与交互规范 (严格遵循)

1. **核心视觉语言**：
   - **配色方案**：主色 `Orange-500` (#F97316)，辅色 `Emerald-500` 和 `Rose-500`，中性色 `Slate-900` 到 `Slate-50`。
   - **圆角规范**：全局采用 `rounded-2xl` (16px) 或 `rounded-3xl`。严禁锐角。
   - **阴影**：采用软阴影 `shadow-sm`。

2. **响应式与布局**：
   - **Mobile First**：移动端单列流式布局，底部导航栏（Bottom Navigation）。
   - **桌面端**：最大宽度 `max-w-7xl`，网格布局 `grid-cols-12`。
   - **容器间距**：移动端 `p-4`，桌面端 `p-8`。

3. **关键组件交互要求**：
   - **宠物卡片**：`aspect-[4/3]` 或 `aspect-square`，`object-cover`。Hover 效果：向上平移 `hover:-translate-y-1` 并加深阴影。预留状态标签。
   - **图片轮播**：详情页使用 Embla Carousel 或 Framer Motion，支持移动端滑屏带指示点。
   - **表单设计**：Focus 时边框变 Primary Color 并加外环 `ring`。
   - **空状态**：搜索无结果时展示插画。

4. **动画与动效 (Framer Motion)**：
   - **页面切换**：`AnimatePresence` 淡入淡出。
   - **列表加载**：交错入场动画。
   - **点赞/收藏**：红心缩放反弹 (Spring animation)。

5. **暗色模式支持 (Dark Mode)**：
   - **策略**：基于 Tailwind `dark:` 类。
   - **色值**：背景 `bg-slate-950`，卡片 `bg-slate-900`。

## 验证计划

> [!NOTE]
> 本项目为全新 MVP，验证以浏览器集成测试为主（无现有测试文件）。

### 浏览器端到端测试流程

1. **Auth 流程** — 打开 `http://localhost:3000/auth/login`，确认 OAuth 按钮可见且跳转正常
2. **宠物浏览** — 打开 `http://localhost:3000/pets`，确认筛选器可用、列表渲染、空状态 UI 友好
3. **宠物详情** — 点击宠物卡片，确认照片轮播、信息完整、未登录点申请跳转登录页
4. **发布宠物** — 登录后切换 Publisher 角色，访问 `/pets/new`，提交表单并验证列表页数据更新
5. **领养申请** — 普通用户提交申请，确认 `/applications` 状态正确，Publisher 在 `/dashboard` 看到待审核申请

### 安全 / RLS 验证

- 验证不同用户间申请数据隔离（A 无法读取 B 的申请）
- 验证未登录访问 `/dashboard`、`/profile`、`/applications` 时被中间件重定向到登录页

### 响应式布局验证

- 浏览器工具切换移动端视口（375px），验证首页、列表页、详情页布局正常
