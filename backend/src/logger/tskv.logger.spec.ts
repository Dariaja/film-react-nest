import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  const logger = new TskvLogger();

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
  ] as const)('пишет уровень %s одной строкой', (level, output) => {
    const spy = jest.spyOn(console, output).mockImplementation(() => undefined);

    logger[level]('C:\\film\tАфиша\r\nЗал', 'Films', { id: 1 });

    expect(spy).toHaveBeenCalledTimes(1);

    expect(spy).toHaveBeenCalledWith(
      'level=' +
        level +
        '\tmessage=C:\\\\film\\tАфиша\\r\\nЗал\toptionalParams=["Films",{"id":1}]',
    );
  });

  it('превращает объект с массивом в строку', () => {
    expect(
      logger.formatMessage('log', {
        seats: [1, 2],
      }),
    ).toBe('level=log\tmessage={"seats":[1,2]}\toptionalParams=[]');
  });

  it('экранирует спецсимволы и в дополнительных параметрах', () => {
    const line = logger.formatMessage('log', 'ok', 'A\tB\nC');

    expect(line.split('\t')).toEqual([
      'level=log',
      'message=ok',
      'optionalParams=["A\\\\tB\\\\nC"]',
    ]);
  });
});
