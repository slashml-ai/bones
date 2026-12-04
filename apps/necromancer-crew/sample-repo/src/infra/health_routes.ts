export function getHealthStatus() {
  return {
    ok: true,
    service: "commerce-api",
    uptimeSec: Math.round(process.uptime()),
  };
}
