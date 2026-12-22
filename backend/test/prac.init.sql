CREATE TABLE IF NOT EXISTS public.films (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    rating double precision NOT NULL,
    director varchar NOT NULL,
    tags text NOT NULL,
    image varchar NOT NULL,
    cover varchar NOT NULL,
    title varchar NOT NULL,
    about varchar NOT NULL,
    description varchar NOT NULL
);

CREATE TABLE IF NOT EXISTS public.schedules (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    daytime varchar NOT NULL,
    hall integer NOT NULL CHECK (hall >= 0),
    rows integer NOT NULL CHECK (rows > 0),
    seats integer NOT NULL CHECK (seats > 0),
    price double precision NOT NULL CHECK (price >= 0),
    taken text NOT NULL DEFAULT '',
    "filmId" uuid NOT NULL
        REFERENCES public.films(id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS schedules_film_id_idx
    ON public.schedules ("filmId");
