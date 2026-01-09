-- Add new fields to registrants table
-- Head covering (for women only)
ALTER TABLE public.registrants ADD COLUMN IF NOT EXISTS head_covering text;

-- Phone type
ALTER TABLE public.registrants ADD COLUMN IF NOT EXISTS phone_type text;

-- License
ALTER TABLE public.registrants ADD COLUMN IF NOT EXISTS has_license boolean DEFAULT false;

-- Body type
ALTER TABLE public.registrants ADD COLUMN IF NOT EXISTS body_type text;

-- ID image URL (will store reference to uploaded image)
ALTER TABLE public.registrants ADD COLUMN IF NOT EXISTS id_image_url text;

-- Update openness_level enum to new values
-- First drop the old constraint and add new one
ALTER TABLE public.registrants ALTER COLUMN openness_level TYPE text;
ALTER TABLE public.registrants ALTER COLUMN partner_openness_level TYPE text;

-- Drop the old enum type and create new one
DROP TYPE IF EXISTS public.openness_level CASCADE;
CREATE TYPE public.openness_level AS ENUM ('very_conservative', 'conservative', 'moderate', 'open', 'modern');

-- Add check constraints for the new enum values
ALTER TABLE public.registrants 
  ADD CONSTRAINT registrants_openness_level_check 
  CHECK (openness_level IN ('very_conservative', 'conservative', 'moderate', 'open', 'modern'));

-- Add check constraint for head covering (only for females)
ALTER TABLE public.registrants 
  ADD CONSTRAINT registrants_head_covering_check 
  CHECK (head_covering IS NULL OR head_covering IN ('wig', 'scarf', 'prefer_wig', 'prefer_scarf', 'flexible'));

-- Add check constraint for phone type
ALTER TABLE public.registrants 
  ADD CONSTRAINT registrants_phone_type_check 
  CHECK (phone_type IS NULL OR phone_type IN ('kosher', 'supported', 'smartphone'));

-- Add check constraint for body type
ALTER TABLE public.registrants 
  ADD CONSTRAINT registrants_body_type_check 
  CHECK (body_type IS NULL OR body_type IN ('very_thin', 'thin', 'average', 'full'));