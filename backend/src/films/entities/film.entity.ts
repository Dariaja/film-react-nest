import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
} from 'typeorm';
import { FilmDto } from '../dto/films.dto';
import { Schedule } from './schedule.entity';

@Entity('films')
export class Film implements FilmDto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('double precision')
  rating: number;

  @Column('varchar')
  director: string;

  @Column('simple-array')
  tags: string[];

  @Column('varchar')
  title: string;

  @Column('varchar')
  about: string;

  @Column('varchar')
  description: string;

  @Column('varchar')
  image: string;

  @Column('varchar')
  cover: string;

  @OneToMany(() => Schedule, (schedule) => schedule.film)
  schedule: Relation<Schedule[]>;
}

export type FilmEntity = Film;
export type ScheduleEntity = Schedule;
