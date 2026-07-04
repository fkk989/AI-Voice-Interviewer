import http from "http";

const PORT = Number(process.env.PORT ?? 3000);

export function startServer(server: http.Server): void {
  server.listen(PORT, () => {
    console.log(PORT)
    console.log(`🚀 HTTP Server: http://localhost:${PORT}`);

    console.log(`🔌 WebSocket Server: ws://localhost:${PORT}/ws`);
  });
}
