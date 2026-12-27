import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no matchMedia.
vi.stubGlobal("matchMedia", () => ({ matches: false }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
