import { WebSocketServer } from "ws";

const PORT = process.env.PORT || 10000;
const wss = new WebSocketServer({ port: PORT });

console.log("WebSocket server running on port", PORT);

const rooms = new Map();

wss.on("connection", (socket) => {
  let currentRoom = null;
  let viewerId = null;

  socket.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    // viewerId is required
    if (!msg.viewerId) {
      socket.send(JSON.stringify({ error: "missing viewerId" }));
      socket.close();
      return;
    }

    viewerId = msg.viewerId;

    // join room
    if (msg.type === "join-room") {
      currentRoom = msg.roomId || ("private-" + viewerId);

      if (!rooms.has(currentRoom)) rooms.set(currentRoom, new Set());
      rooms.get(currentRoom).add(socket);

      socket.send(JSON.stringify({
        type: "joined-room",
        roomId: currentRoom
      }));

      return;
    }

    // send message inside room
    if (msg.type === "message" && currentRoom) {
      const payload = JSON.stringify({
        roomId: currentRoom,
        user: viewerId,
        text: msg.text
      });

      for (const client of rooms.get(currentRoom)) {
        if (client.readyState === 1) client.send(payload);
      }
    }
  });

  socket.on("close", () => {
    if (currentRoom && rooms.has(currentRoom)) {
      rooms.get(currentRoom).delete(socket);
    }
  });
});
