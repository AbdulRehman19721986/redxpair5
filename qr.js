const PastebinAPI = require('pastebin-js');
const pastebin = new PastebinAPI('75TTl3WlG-piY0B40bb_Oh0mxO3nsE7o');
const { makeid } = require('./id');
const QRCode = require('qrcode');
const express = require('express');
const path = require('path');
const fs = require('fs');
let router = express.Router();
const pino = require("pino");
const {
    default: REDX_Tech,
    useMultiFileAuthState,
    jidNormalizedUser,
    Browsers,
    delay,
} = require("@whiskeysockets/baileys");

function removeFile(FilePath) {
    if (!fs.existsSync(FilePath)) return false;
    fs.rmSync(FilePath, { recursive: true, force: true });
}

router.get('/', async (req, res) => {
    const id = makeid();
    async function REDX_QR_CODE() {
        const { state, saveCreds } = await useMultiFileAuthState('./temp/' + id);
        try {
            let Qr_Code_By_REDX = REDX_Tech({
                auth: state,
                printQRInTerminal: false,
                logger: pino({ level: "silent" }),
                browser: Browsers.macOS("Desktop"),
            });

            Qr_Code_By_REDX.ev.on('creds.update', saveCreds);
            Qr_Code_By_REDX.ev.on("connection.update", async (s) => {
                const { connection, lastDisconnect, qr } = s;
                if (qr && !res.headersSent) {
                    const qrBuffer = await QRCode.toBuffer(qr);
                    res.end(qrBuffer);
                }
                if (connection == "open") {
                    await delay(5000);
                    let data = fs.readFileSync(__dirname + `/temp/${id}/creds.json`);
                    await delay(800);
                    let b64data = Buffer.from(data).toString('base64');
                    let session = await Qr_Code_By_REDX.sendMessage(Qr_Code_By_REDX.user.id, { text: 'REDXBOT302~' + b64data });

                    let REDX_TEXT = `
╔══════════════════════════════╗
║   ✅ SESSION CONNECTED       ║
║   🔥 REDXBOT302 🔥           ║
║   👑 Owner: Abdul Rehman Rajpoot
║   👤 Co‑Owner: Muzamil Khan
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔐 YOUR SESSION ID:
   ${b64data}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📌 Prefix: .
👤 Mode: public

🔗 Important Links:
* GitHub: https://github.com/AbdulRehman19721986/redxbot302
* WhatsApp Channel: https://whatsapp.com/channel/0029VbCPnYf96H4SNehkev10
* Telegram Group: https://t.me/TeamRedxhacker2
* YouTube: https://youtube.com/@rootmindtech
* WhatsApp Group: https://chat.whatsapp.com/LhSmx2SeXX75r8I2bxsNDo

✨ Thank you for using REDXBOT! ✨
`;

                    await Qr_Code_By_REDX.sendMessage(Qr_Code_By_REDX.user.id, { text: REDX_TEXT }, { quoted: session });

                    await delay(100);
                    await Qr_Code_By_REDX.ws.close();
                    return await removeFile("temp/" + id);
                } else if (connection === "close" && lastDisconnect && lastDisconnect.error && lastDisconnect.error.output.statusCode != 401) {
                    await delay(10000);
                    REDX_QR_CODE();
                }
            });
        } catch (err) {
            if (!res.headersSent) {
                await res.json({ code: "Service is Currently Unavailable" });
            }
            console.log(err);
            await removeFile("temp/" + id);
        }
    }
    return await REDX_QR_CODE();
});

module.exports = router;