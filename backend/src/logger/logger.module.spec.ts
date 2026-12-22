import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';

import { APP_LOGGER, LoggerModule } from './logger.module';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TskvLogger } from './tskv.logger';

describe('LoggerModule', () => {
  it.each([
    {
      format: undefined,
      expected: DevLogger,
    },
    {
      format: 'dev',
      expected: DevLogger,
    },
    {
      format: 'json',
      expected: JsonLogger,
    },
    {
      format: 'tskv',
      expected: TskvLogger,
    },
  ])('выбирает логгер для LOG_FORMAT=$format', async ({ format, expected }) => {
    const get = jest.fn().mockReturnValue(format);

    const moduleRef = await Test.createTestingModule({
      imports: [LoggerModule],
    })
      .overrideProvider(ConfigService)
      .useValue({ get })
      .compile();

    expect(get).toHaveBeenCalledWith('LOG_FORMAT');

    expect(moduleRef.get(APP_LOGGER)).toBeInstanceOf(expected);

    await moduleRef.close();
  });
});
