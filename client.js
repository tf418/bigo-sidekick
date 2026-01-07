const WS_URL = "wss://server-wilz.onrender.com";
const ROOM_ID = "auto";

let ws = new WebSocket(WS_URL);

ws.onopen = () => {
  document.getElementById("ws-status").textContent = "Connected";
  ws.send(JSON.stringify({ type: "join-room", roomId: ROOM_ID }));
};

ws.onmessage = (evt) => {
  const msg = JSON.parse(evt.data);

  if (msg.type === "bigo-chat") {
    const div = document.createElement("div");
    div.textContent = `${msg.data.user}: ${msg.data.text}`;
    document.getElementById("mMessages").appendChild(div);
  }
};

ws.onerror = () => {
  document.getElementById("ws-status").textContent = "Error";
};

ws.onclose = () => {
  document.getElementById("ws-status").textContent = "Disconnected";
};

document.getElementById("ws-send").addEventListener("click", () => {
  const input = document.getElementById("ws-input");
  const text = input.value.trim();
  if (!text) return;

  ws.send(JSON.stringify({
    type: "message",
    roomId: ROOM_ID,
    text
  }));

  input.value = "";
});
