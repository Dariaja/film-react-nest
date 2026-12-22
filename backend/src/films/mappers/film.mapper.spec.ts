import { Schedule } from '../entities/schedule.entity';
import { toScheduleDto } from './film.mapper';

describe('toScheduleDto', () => {
  it.each([0, 2])('возвращает номер зала %i строкой по схеме API', (hall) => {
    const schedule = new Schedule();
    schedule.hall = hall;
    schedule.taken = [];

    expect(toScheduleDto(schedule).hall).toBe(String(hall));
    expect(schedule.hall).toBe(hall);
  });
});
