const PastebinAPI = require('pastebin-js');
const pastebin = new PastebinAPI('75TTl3WlG-piY0B40bb_Oh0mxO3nsE7o');
const { makeid } = require('./id');
const express = require('express');
const fs = require('fs');
let router = express.Router();
const pino = require('pino');
const {
    default: REDX_Tech,
    useMultiFileAuthState,
    delay,
    makeCacheableSignalKeyStore,
    Browsers
} = require('@whiskeysockets/baileys');

function removeFile(FilePath) {
    if (!fs.existsSync(FilePath)) return false;
    fs.rmSync(FilePath, { recursive: true, force: true });
}

router.get('/', async (req, res) => {
    const id = makeid();
    let num = req.query.number;
    
    async function REDX_PAIR_CODE() {
        const { state, saveCreds } = await useMultiFileAuthState('./temp/' + id);
        try {
            let Pair_Code_By_REDX = REDX_Tech({
                auth: {
                    creds: state.creds,
                    keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'fatal' }).child({ level: 'fatal' })),
                },
                printQRInTerminal: false,
                logger: pino({ level: 'fatal' }).child({ level: 'fatal' }),
                browser: Browsers.macOS('Chrome')
            });

            if (!Pair_Code_By_REDX.authState.creds.registered) {
                await delay(1500);
                num = num.replace(/[^0-9]/g, '');
                const code = await Pair_Code_By_REDX.requestPairingCode(num);
                if (!res.headersSent) {
                    await res.send({ code });
                }
            }

            Pair_Code_By_REDX.ev.on('creds.update', saveCreds);
            Pair_Code_By_REDX.ev.on('connection.update', async (s) => {
                const { connection, lastDisconnect } = s;
                if (connection === 'open') {
                    await delay(5000);
                    let data = fs.readFileSync(__dirname + `/temp/${id}/creds.json`);
                    await delay(800);
                    let b64data = Buffer.from(data).toString('base64');
                    let session = await Pair_Code_By_REDX.sendMessage(Pair_Code_By_REDX.user.id, { text: 'REDXBOT302~' + b64data });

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

                    await Pair_Code_By_REDX.sendMessage(Pair_Code_By_REDX.user.id, { text: REDX_TEXT }, { quoted: session });

                    await delay(100);
                    await Pair_Code_By_REDX.ws.close();
                    return await removeFile('./temp/' + id);
                } else if (connection === 'close' && lastDisconnect && lastDisconnect.error && lastDisconnect.error.output.statusCode != 401) {
                    await delay(10000);
                    REDX_PAIR_CODE();
                }
            });
        } catch (err) {
            console.log('Service restarted');
            await removeFile('./temp/' + id);
            if (!res.headersSent) {
                await res.send({ code: 'Service Currently Unavailable' });
            }
        }
    }
    
    return await REDX_PAIR_CODE();
});

module.exports = router;