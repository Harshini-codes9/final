// ============================================================
// PUBLISH TO TELEGRAM
// Standalone publisher — keeps token out of server.js
// ============================================================

/**
 * Publishes a caption and/or image to a Telegram channel.
 *
 * @param {Object} opts
 * @param {string} [opts.caption]       - Text to send (max 4096 for message, 1024 for photo caption)
 * @param {string} [opts.imageDataUrl]  - Base64 data URL (data:image/png;base64,...)
 * @returns {Promise<{ ok: true, messageId: number }>}
 * @throws Error with { status, message } for caller to forward
 */
async function publishToTelegram({ caption, imageDataUrl }) {

  // -------------------------------------------------------
  // READ CREDENTIALS FROM ENV (never hardcode)
  // -------------------------------------------------------

  const token   = process.env.TELEGRAM_BOT_TOKEN;
  const channel = process.env.TELEGRAM_CHANNEL;

  if (!token || token === "PASTE_TOKEN_HERE") {
    const err = new Error(
      "TELEGRAM_BOT_TOKEN is missing or not set in .env — please add the real token."
    );
    err.status = 503;
    throw err;
  }

  if (!channel) {
    const err = new Error(
      "TELEGRAM_CHANNEL is missing in .env — set it to @your_channel or a numeric chat ID."
    );
    err.status = 503;
    throw err;
  }

  const TG = `https://api.telegram.org/bot${token}`;

  // -------------------------------------------------------
  // SEND PHOTO (if imageDataUrl present)
  // -------------------------------------------------------

  if (imageDataUrl) {

    // Strip the data URL header and decode to binary
    const matches = imageDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!matches) {
      const err = new Error("imageDataUrl is not a valid base64 data URL.");
      err.status = 400;
      throw err;
    }

    const mimeType = matches[1];      // e.g. image/png
    const base64   = matches[2];
    const buffer   = Buffer.from(base64, "base64");
    const blob     = new Blob([buffer], { type: mimeType });

    const form = new FormData();
    form.append("chat_id", channel);
    form.append("photo",   blob, "poster.png");

    if (caption) {
      form.append("caption", caption.slice(0, 1024));
    }

    const resp = await fetch(`${TG}/sendPhoto`, {
      method: "POST",
      body:   form,
    });

    const data = await resp.json();

    if (!data.ok) {
      const err = new Error(data.description || "Telegram sendPhoto returned ok:false");
      err.status = 502;
      throw err;
    }

    return { ok: true, messageId: data.result.message_id };
  }

  // -------------------------------------------------------
  // SEND TEXT MESSAGE (caption only)
  // -------------------------------------------------------

  const resp = await fetch(`${TG}/sendMessage`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({
      chat_id: channel,
      text:    (caption || "").slice(0, 4096),
    }),
  });

  const data = await resp.json();

  if (!data.ok) {
    const err = new Error(data.description || "Telegram sendMessage returned ok:false");
    err.status = 502;
    throw err;
  }

  return { ok: true, messageId: data.result.message_id };
}

module.exports = { publishToTelegram };
