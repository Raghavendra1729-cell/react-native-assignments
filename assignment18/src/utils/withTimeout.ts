// Gives up after a few seconds. When the saved login has expired and there is no internet, the
// Supabase client keeps trying for about 25 seconds, and that is too long to look at a spinner.
// The late answer is ignored. readableError turns this message into "No connection...".
export async function withTimeout<T>(work: PromiseLike<T>, ms = 8000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('Network request failed: timed out')), ms);
  });
  try {
    return await Promise.race([work, limit]);
  } finally {
    clearTimeout(timer);
  }
}
