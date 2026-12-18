import { Injectable, LogLevel } from '@nestjs/common';
import { StructuredLogger } from './structured.logger';
import { serialize } from './serialize';

function escapeValue(value: unknown): string {
  const text = typeof value === 'string' ? value : serialize(value);

  return text
    .replace(/\\/g, '\\\\')
    .replace(/\t/g, '\\t')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\0/g, '\\0');
}

@Injectable()
export class TskvLogger extends StructuredLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return [
      'level=' + level,
      'message=' + escapeValue(message),
      'optionalParams=' + escapeValue(optionalParams),
    ].join('\t');
  }
}
