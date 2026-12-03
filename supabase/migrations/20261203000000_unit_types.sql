-- Replace units.bedrooms with a unit type that fits how Kenyan rentals are described
-- (single room, bedsitter, studio, 1–4+ BR, shops, offices).
-- More types can be added later with: alter type public.unit_type add value '...';

create type public.unit_type as enum (
  'single_room',
  'bedsitter',
  'studio',
  'one_bedroom',
  'two_bedroom',
  'three_bedroom',
  'four_plus_bedroom',
  'shop',
  'office',
  'other'
);

alter table public.units add column unit_type public.unit_type;

-- Carry existing bedroom counts across.
update public.units
set unit_type = case
  when bedrooms = 0 then 'bedsitter'
  when bedrooms = 1 then 'one_bedroom'
  when bedrooms = 2 then 'two_bedroom'
  when bedrooms = 3 then 'three_bedroom'
  when bedrooms >= 4 then 'four_plus_bedroom'
  else 'other'
end::public.unit_type;

alter table public.units
  alter column unit_type set default 'other',
  alter column unit_type set not null,
  drop column bedrooms;
