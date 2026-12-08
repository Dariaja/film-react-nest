import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';
import { FilmsRepository } from '../films/films.repository';

@Injectable()
export class AppRepository implements FilmsRepository {
  constructor(
    @InjectRepository(Film)
    private readonly films: Repository<Film>,

    @InjectRepository(Schedule)
    private readonly schedules: Repository<Schedule>,
  ) {}

  findAll(): Promise<Film[]> {
    return this.films.find({
      order: { id: 'ASC' },
    });
  }

  findById(id: string): Promise<Film | null> {
    if (!isUUID(id)) return Promise.resolve(null);

    return this.films.findOne({
      where: { id },
      relations: { schedule: true },
      order: {
        schedule: {
          daytime: 'ASC',
          id: 'ASC',
        },
      },
    });
  }

  reserveSeats(
    filmId: string,
    sessionId: string,
    places: string[],
  ): Promise<boolean> {
    return this.updateSeats(filmId, sessionId, (schedule) => {
      if (places.some((place) => schedule.taken.includes(place))) {
        return false;
      }

      schedule.taken = [...new Set([...schedule.taken, ...places])];

      return true;
    });
  }

  async releaseSeats(
    filmId: string,
    sessionId: string,
    places: string[],
  ): Promise<void> {
    await this.updateSeats(filmId, sessionId, (schedule) => {
      schedule.taken = schedule.taken.filter(
        (place) => !places.includes(place),
      );

      return true;
    });
  }

  private updateSeats(
    filmId: string,
    sessionId: string,
    update: (schedule: Schedule) => boolean,
  ): Promise<boolean> {
    return this.schedules.manager.transaction(async (manager) => {
      const repository = manager.getRepository(Schedule);

      const schedule = await repository.findOne({
        where: {
          id: sessionId,
          filmId,
        },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!schedule || !update(schedule)) {
        return false;
      }

      await repository.save(schedule);
      return true;
    });
  }
}
