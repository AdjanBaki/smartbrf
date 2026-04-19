export const withLatency = async <T>(data: T, delay = 280): Promise<T> => {
  await new Promise((resolve) => setTimeout(resolve, delay));
  return data;
};

export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));
