export const sleepMs = (ms: number) => {
  return new Promise<undefined>((resolve) => setTimeout(resolve, ms));
};
