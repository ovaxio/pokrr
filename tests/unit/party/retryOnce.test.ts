import { describe, expect, it, vi } from "vitest";
import { retryOnce } from "../../../party/retryOnce";

describe("retryOnce", () => {
  it("ne relance pas une tâche réussie", async () => {
    const task = vi.fn().mockResolvedValue(undefined);
    await retryOnce(task, 0);
    expect(task).toHaveBeenCalledTimes(1);
  });

  it("rattrape un échec ponctuel", async () => {
    const task = vi.fn().mockRejectedValueOnce(new Error("panne")).mockResolvedValue(undefined);
    await retryOnce(task, 0);
    expect(task).toHaveBeenCalledTimes(2);
  });

  it("remonte l'erreur après deux échecs", async () => {
    const task = vi.fn().mockRejectedValue(new Error("panne"));
    await expect(retryOnce(task, 0)).rejects.toThrow("panne");
    expect(task).toHaveBeenCalledTimes(2);
  });
});
