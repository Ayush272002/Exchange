import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { apiGet, apiPost } from "../api-client";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  document.cookie = "XSRF-TOKEN=; max-age=0";
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

it("gets a CSRF token first when there isn't one", async () => {
  fetchMock.mockImplementation(async () => {
    document.cookie = "XSRF-TOKEN=token-1";
    return new Response(null, { status: 204 });
  });
  await apiPost("/api/thing", { json: { a: 1 } });

  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(fetchMock.mock.lastCall).toEqual([
    "/api/thing",
    {
      method: "POST",
      headers: {
        "X-XSRF-TOKEN": "token-1",
        "Content-Type": "application/json",
      },
      body: '{"a":1}',
    },
  ]);
});

it("reuses a token it already has", async () => {
  document.cookie = "XSRF-TOKEN=token-2";
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
  await apiPost("/api/thing");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it("throws the status when a request fails", async () => {
  document.cookie = "XSRF-TOKEN=token-3";
  fetchMock.mockResolvedValue(new Response(null, { status: 409 }));
  await expect(apiPost("/api/thing")).rejects.toMatchObject({ status: 409 });
});

it("reads JSON, and throws the status when it can't", async () => {
  fetchMock.mockResolvedValueOnce(Response.json([1]));
  expect(await apiGet("/api/thing")).toEqual([1]);
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
  await expect(apiGet("/api/thing")).rejects.toMatchObject({ status: 401 });
});
