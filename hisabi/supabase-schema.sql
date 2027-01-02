-- ============================================================
--  EDU CARDS — مخطط قاعدة البيانات + سياسات RLS
--  الصقه في Supabase → SQL Editor → Run (مشروع educards الجديد)
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- المدرسين (مرتبط بـauth.users) ----------
create table if not exists public.teachers (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  phone       text,
  subject     text,
  city        text,
  public_slug text unique,             -- لينك صفحة المدرس: /t/<slug>
  is_public   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- الكروت ----------
create table if not exists public.cards (
  id          text primary key,        -- EDU-1001
  teacher_id  uuid not null references public.teachers(id) on delete cascade,
  name        text not null,
  grade       text,
  subject     text,
  fee         numeric(10,2) not null check (fee >= 0),
  monthly_cost numeric(10,2) not null default 0,
  seats       int not null default 10 check (seats between 1 and 500),
  archived    boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists cards_teacher_idx on public.cards(teacher_id);

-- ---------- الطلاب ----------
create table if not exists public.students (
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  card_id    text not null references public.cards(id) on delete cascade,
  full_name  text not null,
  phone      text,
  guardian_phone text,
  auth_uid   uuid references auth.users(id) on delete set null,  -- لو الطالب عمل حساب
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists students_card_idx on public.students(card_id);
create index if not exists students_teacher_idx on public.students(teacher_id);

-- ---------- المدفوعات (صف لكل شهر لكل طالب) ----------
create table if not exists public.payments (
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  card_id    text not null references public.cards(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  period     text not null,            -- '2026-09' ... '2027-08'
  amount     numeric(10,2) not null check (amount >= 0),
  method     text not null default 'cash'
             check (method in ('cash','vodafone_cash','instapay','bank','other')),
  status     text not null default 'paid'
             check (status in ('paid','pending','rejected')),
  receipt_url text,
  paid_at    timestamptz not null default now(),
  unique (student_id, period)
);
create index if not exists payments_card_idx on public.payments(card_id);
create index if not exists payments_student_idx on public.payments(student_id);

-- ---------- الحضور ----------
create table if not exists public.attendance (
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  card_id    text not null references public.cards(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  session_at timestamptz not null,
  state      text not null check (state in ('present','late','absent','excused')),
  unique (student_id, session_at)
);

-- ============================================================
--  RLS — كل مدرس يشوف بياناته بس، والطالب يشوف كارته بس
-- ============================================================
alter table public.teachers  enable row level security;
alter table public.cards     enable row level security;
alter table public.students  enable row level security;
alter table public.payments  enable row level security;
alter table public.attendance enable row level security;

-- المدرس: صفّه هو
drop policy if exists teachers_self on public.teachers;
create policy teachers_self on public.teachers
  for all using (id = auth.uid()) with check (id = auth.uid());

-- الكروت: صاحبها بس، والقراءة العامة للكروت غير المؤرشفة لمدرس عام
drop policy if exists cards_owner on public.cards;
create policy cards_owner on public.cards
  for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists cards_public_read on public.cards;
create policy cards_public_read on public.cards
  for select using (
    archived = false and exists (
      select 1 from public.teachers t where t.id = cards.teacher_id and t.is_public
    )
  );

-- الطلاب: المدرس بيشوف/يعدّل طلابه، والطالب بيشوف صفّه هو
drop policy if exists students_owner on public.students;
create policy students_owner on public.students
  for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists students_self_read on public.students;
create policy students_self_read on public.students
  for select using (auth_uid = auth.uid());

-- المدفوعات: المدرس بس اللي يكتب، والطالب يقرأ مدفوعاته
drop policy if exists payments_owner on public.payments;
create policy payments_owner on public.payments
  for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists payments_student_read on public.payments;
create policy payments_student_read on public.payments
  for select using (
    exists (select 1 from public.students s
            where s.id = payments.student_id and s.auth_uid = auth.uid())
  );

-- الحضور: نفس القاعدة
drop policy if exists attendance_owner on public.attendance;
create policy attendance_owner on public.attendance
  for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists attendance_student_read on public.attendance;
create policy attendance_student_read on public.attendance
  for select using (
    exists (select 1 from public.students s
            where s.id = attendance.student_id and s.auth_uid = auth.uid())
  );

-- ملاحظة: ولي الأمر بياخد لينك مقروء فقط (view + token)، مش حساب.
