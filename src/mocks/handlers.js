import { delay, http, HttpResponse } from "msw";

const params = new URLSearchParams(window.location.search);
const modeParam = params.get("mock");
const latencyParam = Number(params.get("latency"));
const latencyIsValid =
  params.has("latency") && Number.isFinite(latencyParam) && latencyParam >= 0;

const mockSettings = {
  mode: modeParam === "500" || modeParam === "409" ? modeParam : "none",
  latency: latencyIsValid ? Math.min(latencyParam, 10000) : 600,
};

export const handlers = [
  http.post("/api/mutations", async ({ request }) => {
    const mutation = await request.json();

    await delay(mockSettings.latency);

    if (mockSettings.mode === "500") {
      return HttpResponse.json(
        { message: "Mock server error" },
        { status: 500 },
      );
    }

    if (mockSettings.mode === "409" && !mutation.force) {
      const data = mutation.data ?? {};
      const server = {
        ...data,
        version: mutation.baseVersion + 1,
        lastModifiedAt: new Date().toISOString(),
      };
      if (typeof data.title === "string") {
        server.title = `${data.title} (server)`;
      }
      if (typeof data.cost === "number") {
        server.cost = data.cost + 100;
      }
      if (typeof data.fromDayId === "string") {
        server.dayId = data.fromDayId;
      }
      return HttpResponse.json(
        { message: "Version conflict", server },
        { status: 409 },
      );
    }

    return HttpResponse.json({
      ok: true,
      id: mutation.id,
      version: mutation.baseVersion + 1,
    });
  }),
];
