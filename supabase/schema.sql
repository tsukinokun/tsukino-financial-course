-- 学習記録（合格した回・公式カード）を1人1行で保存するテーブル。
-- 法律講座と同じ Supabase プロジェクトで使う。法律講座の progress テーブルには触らない。
-- Supabase のダッシュボード → SQL Editor に貼り付けて実行する。

create table if not exists public.fp_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{"passed": {}, "cards": []}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ログインした人だけがこのテーブルを使える（新しいプロジェクトでは自動で許可されないため明示する）
revoke all on public.fp_progress from anon;
grant select, insert, update on public.fp_progress to authenticated;

-- 自分の行だけ読み書きできるようにする
alter table public.fp_progress enable row level security;

drop policy if exists "fp_progress_select_own" on public.fp_progress;
create policy "fp_progress_select_own" on public.fp_progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "fp_progress_insert_own" on public.fp_progress;
create policy "fp_progress_insert_own" on public.fp_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "fp_progress_update_own" on public.fp_progress;
create policy "fp_progress_update_own" on public.fp_progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
