import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  const logger = new JsonLogger();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    ['log', 'log'],
    ['warn', 'warn'],
    ['error', 'error'],
    ['debug', 'debug'],
    ['verbose', 'log'],
    ['fatal', 'error'],
  ] as const)('пишет уровень %s и сохраняет аргументы', (level, output) => {
    const spy = jest.spyOn(console, output).mockImplementation(() => undefined);

    const message = {
      text: 'Привет\nиз Nest',
    };

    logger[level](message, 'FilmsService', 42, [1, 2]);

    expect(spy).toHaveBeenCalledTimes(1);

    expect(spy.mock.calls[0]).toHaveLength(1);

    expect(JSON.parse(spy.mock.calls[0][0])).toEqual({
      level,
      message,
      optionalParams: ['FilmsService', 42, [1, 2]],
    });
  });

  it('сохраняет сообщение ошибки без дополнительных аргументов', () => {
    const line = logger.formatMessage('error', new Error('Нет соединения'));

    expect(JSON.parse(line)).toMatchObject({
      message: {
        name: 'Error',
        message: 'Нет соединения',
      },
      optionalParams: [],
    });
  });

  it('обрабатывает циклические ссылки и большие целые числа', () => {
    const obj: Record<string, unknown> = {
      id: BigInt(123),
    };

    obj.self = obj;

    const line = logger.formatMessage('debug', obj, obj);

    const expected = {
      id: '123',
      self: '[Circular]',
    };

    expect(JSON.parse(line)).toEqual({
      level: 'debug',
      message: expected,
      optionalParams: [expected],
    });
  });
});
