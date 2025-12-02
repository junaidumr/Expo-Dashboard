-- Migration: Add expo_token column to existing users table
-- Run this if you already have the users table created

-- Add the expo_token column
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS expo_token text;

-- Update the trigger function to include expo_token
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (uid, email, "displayName", phone, "createdAt", "lastLogin", providers, "providerType", expo_token)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.phone,
    new.created_at,
    new.last_sign_in_at,
    array[new.raw_app_meta_data ->> 'provider'],
    new.raw_app_meta_data ->> 'provider',
    new.raw_user_meta_data ->> 'expo_token'
  );
  RETURN new;
END;
$$;

-- Optional: Create a function to update expo_token for existing users
CREATE OR REPLACE FUNCTION public.update_user_expo_token(user_uid uuid, token text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  UPDATE public.users
  SET expo_token = token
  WHERE uid = user_uid;
END;
$$;

COMMENT ON FUNCTION public.update_user_expo_token IS 'Updates the expo_token for a specific user. Call this from your app when a user updates their push notification token.';
