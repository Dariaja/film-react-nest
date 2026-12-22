export function serialize(value: unknown): string {
  const parents: object[] = [];

  return JSON.stringify(
    value,
    function (this: object, key: string, item: unknown): unknown {
      if (item instanceof Error) {
        return {
          name: item.name,
          message: item.message,
          stack: item.stack,
        };
      }

      if (
        typeof item === 'bigint' ||
        typeof item === 'symbol' ||
        typeof item === 'function'
      ) {
        return String(item);
      }

      if (item === undefined) {
        return null;
      }

      if (item && typeof item === 'object') {
        while (parents.length && parents[parents.length - 1] !== this) {
          parents.pop();
        }

        if (parents.includes(item)) {
          return '[Circular]';
        }

        parents.push(item);
      }

      return item;
    },
  );
}
