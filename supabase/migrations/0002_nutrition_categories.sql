-- The range is nutrition supplements: replace the original kitchen / body-care / home categories.
alter table public.products drop constraint if exists products_category_check;
update public.products set category = 'daily-nutrition' where category not in ('daily-nutrition', 'protein-gut', 'ayurveda');
alter table public.products add constraint products_category_check
  check (category in ('daily-nutrition', 'protein-gut', 'ayurveda'));
