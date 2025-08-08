const WebSocket = require('ws');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`Genesis-97X Backend running on port ${PORT}`);
});

const wss = new WebSocket.Server({ server });

// 🔹 Connect to Engine WS with API key
const engineWS = new WebSocket("wss://oliver-engine-production.up.railway.app/ws?k=APPAs-KEY-1");

engineWS.on('open', () => {
    console.log("✅ Connected to Engine WS");
});

engineWS.on('error', (err) => {
    console.error("❌ Engine WS Error:", err.message);
});

engineWS.on('message', (data) => {
    try {
        const signal = JSON.parse(data);

        // ✅ Filter Genesis-97X only & confidence >= 95%
        if (signal.strategy === "GENESIS-97X" && signal.confidence >= 95) {
            const filtered = {
                pair: signal.pair,
                action: signal.action,
                confidence: signal.confidence,
                timeframe: signal.timeframe,
                expiry: signal.expiry
            };

            // Send to all connected frontend clients
            wss.clients.forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(JSON.stringify(filtered));
                }
            });
        }
    } catch (err) {
        console.error("Parse error:", err);
    }
});
