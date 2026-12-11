-- Rename skin_phototype to baseline_skin_tone to reflect the new onboarding data model
alter table public.profiles rename column skin_phototype to baseline_skin_tone;
