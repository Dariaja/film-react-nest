import { Test } from '@nestjs/testing';

import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let controller: FilmsController;

  let service: jest.Mocked<Pick<FilmsService, 'findAll' | 'findSchedule'>>;

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findSchedule: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [
        {
          provide: FilmsService,
          useValue: service,
        },
      ],
    }).compile();

    controller = moduleRef.get(FilmsController);
  });

  it('findAll возвращает список из сервиса', async () => {
    const result = {
      total: 1,
      items: [
        {
          id: '0e33c7f6-27a7-4aa0-8e61-65d7e5effecf',
          title: 'Премьера',
          director: 'Режиссёр',
          rating: 8,
          tags: ['Драма'],
          about: 'О фильме',
          description: 'Описание',
          image: '/bg1s.jpg',
          cover: '/bg1c.jpg',
        },
      ],
    };

    service.findAll.mockResolvedValue(result);

    await expect(controller.findAll()).resolves.toEqual(result);

    expect(service.findAll).toHaveBeenCalledTimes(1);

    expect(service.findAll).toHaveBeenCalledWith();
  });

  it('findSchedule передаёт id фильма и возвращает расписание', async () => {
    const id = '0e33c7f6-27a7-4aa0-8e61-65d7e5effecf';

    const result = {
      total: 1,
      items: [
        {
          id: 'f2e429b0-685d-41f8-a8cd-1d8cb63b99ce',
          daytime: '2024-06-28T10:00:53+03:00',
          hall: '1',
          rows: 5,
          seats: 10,
          price: 350,
          taken: ['2:3'],
        },
      ],
    };

    service.findSchedule.mockResolvedValue(result);

    await expect(controller.findSchedule(id)).resolves.toEqual(result);

    expect(service.findSchedule).toHaveBeenCalledTimes(1);

    expect(service.findSchedule).toHaveBeenCalledWith(id);
  });
});
