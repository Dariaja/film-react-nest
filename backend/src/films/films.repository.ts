import { FilmEntity } from './entities/film.entity';

export abstract class FilmsRepository {
  abstract findAll(): Promise<FilmEntity[]>;

  abstract findById(id: string): Promise<FilmEntity | null>;

  abstract reserveSeats(
    filmId: string,
    sessionId: string,
    places: string[],
  ): Promise<boolean>;

  abstract releaseSeats(
    filmId: string,
    sessionId: string,
    places: string[],
  ): Promise<void>;
}
