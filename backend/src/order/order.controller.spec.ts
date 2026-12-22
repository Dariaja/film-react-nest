import { Test } from '@nestjs/testing';

import { CreateOrderDto } from './dto/order.dto';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  it('create передаёт исходный DTO и возвращает результат сервиса', async () => {
    const service: jest.Mocked<Pick<OrderService, 'create'>> = {
      create: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: service,
        },
      ],
    }).compile();

    const controller = moduleRef.get(OrderController);

    const dto: CreateOrderDto = {
      email: 'cinema@example.com',
      phone: '+79990000000',
      tickets: [
        {
          film: '0e33c7f6-27a7-4aa0-8e61-65d7e5effecf',
          session: 'f2e429b0-685d-41f8-a8cd-1d8cb63b99ce',
          row: 1,
          seat: 2,
        },
      ],
    };

    const result = {
      total: 1,
      items: [
        {
          ...dto.tickets[0],
          id: 'a439b9a2-da44-45e0-8433-8045392decfa',
          daytime: '2024-06-28T10:00:53+03:00',
          price: 350,
        },
      ],
    };

    service.create.mockResolvedValue(result);

    await expect(controller.create(dto)).resolves.toEqual(result);

    expect(service.create).toHaveBeenCalledTimes(1);

    expect(service.create).toHaveBeenCalledWith(dto);

    expect(service.create.mock.calls[0][0]).toBe(dto);
  });
});
