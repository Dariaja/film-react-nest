import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { FilmsController } from '../src/films/films.controller';
import { FilmsRepository } from '../src/films/films.repository';
import { FilmsService } from '../src/films/films.service';
import { OrderController } from '../src/order/order.controller';
import { OrderService } from '../src/order/order.service';

describe('HTTP API афиши', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const repository: Pick<FilmsRepository, 'findAll' | 'findById'> = {
      findAll: async () => [],
      findById: async () => null,
    };
    const moduleRef = await Test.createTestingModule({
      controllers: [FilmsController, OrderController],
      providers: [
        FilmsService,
        OrderService,
        { provide: FilmsRepository, useValue: repository },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/afisha');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /films возвращает пустой каталог, если фильмов нет', () =>
    request(app.getHttpServer())
      .get('/api/afisha/films/')
      .expect(200, { total: 0, items: [] }));

  it('GET /films/:id/schedule возвращает 404 для неизвестного фильма', () =>
    request(app.getHttpServer())
      .get('/api/afisha/films/0e33c7f6-27a7-4aa0-8e61-65d7e5effecf/schedule')
      .expect(404, { error: 'Фильм не найден' }));

  it('POST /order отклоняет заказ с пустым списком билетов', () =>
    request(app.getHttpServer())
      .post('/api/afisha/order')
      .send({ email: 'demo@example.com', phone: '+79990000000', tickets: [] })
      .expect(400));
});
