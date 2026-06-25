import { InternalServerErrorException, Logger } from '@nestjs/common';
import { sleepMs } from './sleep';

export const retryExponentialBackoff = async <T, E = any>(options: {
  callback: () => T;
  catchCallback?: (error: E, retry: number, logLabel: string) => unknown;
  logLabel?: string;
  maxRetries?: number;
  finallyCallBack?: () => unknown;
  maxDelayMs?: number;
  failedFinallyCallBack?: (error: any, logLabel: string) => unknown;
  ignoreRetry?: (e: E) => boolean;
  throwErr?: boolean;
  silent?: boolean; // Add silent option here
  minDelayMs?: number;
}): Promise<Awaited<T> | undefined> => {
  const logger = new Logger(options.logLabel ?? retryExponentialBackoff.name);
  let multiply = 1;
  let ms = options.minDelayMs ?? 0;
  let r: Awaited<T> | undefined;
  let completed = false;
  let errorObj: any;
  const maxRetries = options.maxRetries ?? Number.MAX_SAFE_INTEGER;
  const maxDelayMs = options.maxDelayMs ?? 3600000; // Default to 1 hour
  const logLabel = options.logLabel ?? ''; // Default to empty string

  const execFinally = async () => {
    if (options.failedFinallyCallBack && !completed) {
      try {
        options.failedFinallyCallBack(errorObj, logLabel);
      } catch (error) {
        logger.warn(`${logLabel} Failed error in failedFinallyCallBack`, error);
      }
    }
    if (options.finallyCallBack) {
      try {
        await options.finallyCallBack();
      } catch (error) {
        logger.warn(`${logLabel} Failed error in finallyCallBack`, error);
      }
    }
  };

  for (let retry = 0; retry < maxRetries; retry++) {
    try {
      r = await options.callback();
      if (retry && !options.silent) {
        // Conditionally log success
        logger.log(`${logLabel} Attempt ${retry + 1} success`);
      }
      completed = true;
      break;
    } catch (error) {
      errorObj = error;
      if (options.catchCallback) {
        try {
          await options.catchCallback(error, retry, logLabel);
        } catch (e) {
          logger.warn(
            `${logLabel} Attempt ${retry + 1} failed error in catchCallback`,
            error
          );
        }
      }
      if (!options.silent) {
        // Conditionally log failure
        logger.warn(`${logLabel} Attempt ${retry + 1} failed`, error);
      }
      if (
        retry === maxRetries - 1 ||
        (options.ignoreRetry && options.ignoreRetry(error))
      ) {
        await execFinally();
        if (options.throwErr) {
          logger.error(`${logLabel} Attempt ${retry + 1} failed`, error);
          throw new InternalServerErrorException();
        }
        return undefined; // Return undefined if retries are exhausted or ignored
      }
      if (multiply < 3600) {
        multiply *= 2;
        ms = 1000 * multiply;
      }
      if (ms > maxDelayMs) {
        ms = maxDelayMs;
      }
      await sleepMs(ms);
    }
  }

  await execFinally();
  return r;
};
