-- ============================================================================
-- TOPON HAIR DRESSER — Migration 0005:
--   • Secure instant Admin Email transfer/update RPC (update_admin_email)
--   • Allows owner to hand over Admin login to Topon Roy's own email anytime
-- ============================================================================

create or replace function public.update_admin_email(p_new_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_clean text := lower(trim(coalesce(p_new_email, '')));
begin
  if v_uid is null or not public.is_admin() then
    raise exception 'Unauthorized: Admin login required';
  end if;

  if v_clean !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Please enter a valid email address';
  end if;

  if exists (
    select 1 from auth.users where lower(email) = v_clean and id <> v_uid
  ) then
    raise exception 'This email address is already registered to another account';
  end if;

  -- Update Supabase Auth user email & keep confirmed
  update auth.users
  set email = v_clean,
      email_confirmed_at = coalesce(email_confirmed_at, now()),
      email_change = '',
      raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('email', v_clean),
      updated_at = now()
  where id = v_uid;

  -- Keep email identity provider row synced
  update auth.identities
  set identity_data = coalesce(identity_data, '{}'::jsonb) || jsonb_build_object('email', v_clean),
      updated_at = now()
  where user_id = v_uid and provider = 'email';

  -- Sync public RBAC admin_users table
  update public.admin_users
  set email = v_clean
  where user_id = v_uid;

  return jsonb_build_object('email', v_clean, 'updated', true);
end;
$$;

grant execute on function public.update_admin_email(text) to authenticated;
