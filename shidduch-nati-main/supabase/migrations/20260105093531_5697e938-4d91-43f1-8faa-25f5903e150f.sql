-- Create interests table to track when users express interest in each other
CREATE TABLE public.interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  to_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(from_user_id, to_user_id)
);

-- Enable RLS
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;

-- Users can see their own interests (sent and received)
CREATE POLICY "Users can view their interests"
ON public.interests FOR SELECT
TO authenticated
USING (auth.uid() = from_user_id OR auth.uid() = to_user_id);

-- Users can create interests
CREATE POLICY "Users can create interests"
ON public.interests FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = from_user_id);

-- Users can delete their own interests
CREATE POLICY "Users can delete their interests"
ON public.interests FOR DELETE
TO authenticated
USING (auth.uid() = from_user_id);

-- Add visibility settings columns to registrants
ALTER TABLE public.registrants
ADD COLUMN public_fields text[] DEFAULT ARRAY['full_name', 'age', 'city', 'sector', 'family_type', 'openness_level']::text[],
ADD COLUMN private_fields text[] DEFAULT ARRAY['id_number', 'profession', 'about_me', 'looking_for', 'height', 'body_type', 'head_covering', 'phone_type', 'has_license']::text[];

-- Create a function to check if there's mutual interest
CREATE OR REPLACE FUNCTION public.has_mutual_interest(viewer_id uuid, profile_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.interests i1
    JOIN public.interests i2 ON i1.from_user_id = i2.to_user_id AND i1.to_user_id = i2.from_user_id
    WHERE i1.from_user_id = viewer_id AND i1.to_user_id = profile_user_id
  )
$$;