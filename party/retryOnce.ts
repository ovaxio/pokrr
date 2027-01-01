// Une seule nouvelle tentative : au-delà, la panne n'est plus ponctuelle et l'appelant doit la journaliser.
export async function retryOnce(task: () => Promise<void>, delayMs: number): Promise<void> {
  try {
    await task();
  } catch {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    await task();
  }
}
