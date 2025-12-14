import WebSocket from "ws";
import { assets,WS_URL } from "./config";
import { decimals, latestPrices } from "./store";
import {redis} from './redis'


let ws: WebSocket;
let requestId = 1;

function connectWebSocket() {
  ws = new WebSocket(WS_URL);

  ws.on("open", handleOpen);
  ws.on("message", handleMessage);
  ws.on("error", handleError);
  ws.on("close", handleClose);
}


function handleOpen() {
  console.log(" Connected to price WebSocket");
  assets.forEach(subscribeToAsset);
}

function handleMessage(message: WebSocket.RawData) {
  try {
    const parsed = JSON.parse(message.toString());

    if (parsed?.data?.e !== "bookTicker") return;

    const symbol = parsed.data.s;
    const ask = Number(parsed.data.a);
    const bid = Number(parsed.data.b);

    const midPrice = (ask + bid) / 2;

    latestPrices[symbol] = {
      price: midPrice,
      decimal: decimals[symbol]!,
    };
  } catch (err) {
    console.error("❌ WS message parse error:", err);
  }
}

function handleError(err: Error) {
  console.error(" WS error:", err);
}

function handleClose(code: number, reason: Buffer) {
  console.error(` WS closed (${code}): ${reason.toString()}`);
  setTimeout(connectWebSocket, 5000);
}



function subscribeToAsset(asset: string) {
  const message = {
    method: "SUBSCRIBE",
    params: [`bookTicker.${asset}`],
    id: requestId++,
  };
  ws.send(JSON.stringify(message));
  console.log(`📡 Subscribed to ${asset}`);
}


async function publishPricesToRedis() {
  const updates = Object.entries(latestPrices).map(([symbol, data]) => ({
    asset: symbol.split("_")[0],
    price: Math.round(data.price * 10 ** data.decimal),
    decimals: data.decimal,
  }));
  console.log(updates)
  if (updates.length === 0) return;

  await redis.xadd(
    "price_stream",
    "MAXLEN",
    "~",
    "10000",
    "*",
    "data",
    JSON.stringify({ price_updates: updates })
  );
  
}


connectWebSocket();

setInterval(() => {
  publishPricesToRedis().catch(console.error);
}, 100);
