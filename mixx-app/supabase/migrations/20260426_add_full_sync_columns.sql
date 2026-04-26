-- Adds full-sync columns required by src/lib/supabaseProjects.js

alter table public.projects
  add column if not exists kitchen_design_style text default '';

alter table public.projects
  add column if not exists equipment_items jsonb not null default '{}'::jsonb;

alter table public.projects
  add column if not exists fittings_items jsonb not null default '{}'::jsonb;

alter table public.project_images
  add column if not exists meta jsonb not null default '{}'::jsonb;
