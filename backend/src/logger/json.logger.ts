import { Injectable, LogLevel } from '@nestjs/common';
import { StructuredLogger } from './structured.logger';
import { serialize } from './serialize';

@Injectable()
export class JsonLogger extends StructuredLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return serialize({
      level,
      message,
      optionalParams,
    });
  }
}
