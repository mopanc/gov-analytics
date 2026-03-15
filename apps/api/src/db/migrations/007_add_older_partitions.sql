-- Add partitions for older years (2012-2017)
-- Must detach default first, create new partitions, move data, then reattach

-- 1. Detach the default partition
ALTER TABLE public.contracts DETACH PARTITION public.contracts_default;

-- 2. Create new partitions
CREATE TABLE IF NOT EXISTS public.contracts_2012 PARTITION OF public.contracts FOR VALUES FROM (2012) TO (2013);
CREATE TABLE IF NOT EXISTS public.contracts_2013 PARTITION OF public.contracts FOR VALUES FROM (2013) TO (2014);
CREATE TABLE IF NOT EXISTS public.contracts_2014 PARTITION OF public.contracts FOR VALUES FROM (2014) TO (2015);
CREATE TABLE IF NOT EXISTS public.contracts_2015 PARTITION OF public.contracts FOR VALUES FROM (2015) TO (2016);
CREATE TABLE IF NOT EXISTS public.contracts_2016 PARTITION OF public.contracts FOR VALUES FROM (2016) TO (2017);
CREATE TABLE IF NOT EXISTS public.contracts_2017 PARTITION OF public.contracts FOR VALUES FROM (2017) TO (2018);

-- 3. Move data from default to the new partitions
INSERT INTO public.contracts SELECT * FROM public.contracts_default WHERE year >= 2012 AND year < 2018;
DELETE FROM public.contracts_default WHERE year >= 2012 AND year < 2018;

-- 4. Reattach the default partition
ALTER TABLE public.contracts ATTACH PARTITION public.contracts_default DEFAULT;
