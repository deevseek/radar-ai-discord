#!/usr/bin/env node
/**
 * Radar model AI gratis resmi untuk Discord.
 * Node.js 20+, tanpa dependensi eksternal.
 */

import fs from "node:fs";

const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;
const SEEN_FILE = ".seen-free-models.json";
const API_URL = "https://openrouter.ai/api/v1/models";
const BATCH_SIZE = 10;

if (!WEBHOOK_URL || !/^https:\/\/discord\.com\/api\/webhooks\//.test(WEBHOOK_URL)) {
  console.error("DISCORD_WEBHOOK_URL belum diatur atau tidak valid.");
  process.exit(1);
}

function loadSeen() {
  try {
    return new Set(JSON.parse(fs.readFileSync(SEEN_FILE, "utf8")));
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw new Error(`Gagal membaca ${SEEN_FILE}: ${error.message}`);
    }
    return new Set();
  }
}

function saveSeen(seen) {
  fs.writeFileSync(SEEN_FILE, JSON.stringify([...seen].sort(), null, 2) + "\n");
}

async function sendDiscord(models) {
  const fields = models.map((model) => ({
    name: String(model.name || model.id).slice(0, 256),
    value: [
      `ID: \`${model.id}\``,
      `Konteks: ${Number(model.context_length || 0).toLocaleString("id-ID")} token`,
      model.description ? String(model.description).slice(0, 250) : null,
    ].filter(Boolean).join("\n").slice(0, 1024),
    inline: false,
  }));

  const response = await fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "Free AI Radar",
      allowed_mentions: { parse: [] },
      embeds: [{
        title: `${models.length} Model AI Gratis Baru Terdeteksi`,
        description: "Model dengan harga masukan dan keluaran $0 pada katalog OpenRouter.",
        color: 0x16a34a,
        fields,
        footer: { text: "Ant Dev Labs · Free AI Radar" },
        timestamp: new Date().toISOString(),
      }],
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Discord webhook HTTP ${response.status}: ${detail.slice(0, 500)}`);
  }
}

async function main() {
  const response = await fetch(API_URL, {
    headers: { "Accept": "application/json", "User-Agent": "Ant-Dev-Labs-Free-AI-Radar/1.0" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`OpenRouter HTTP ${response.status}`);

  const payload = await response.json();
  if (!Array.isArray(payload.data)) throw new Error("Format katalog OpenRouter tidak sesuai.");

  const freeModels = payload.data.filter((model) => {
    const prompt = model.pricing?.prompt;
    const completion = model.pricing?.completion;
    const promptFree = prompt !== undefined && prompt !== null && Number(prompt) === 0;
    const completionFree = completion !== undefined && completion !== null && Number(completion) === 0;
    return Boolean(model.id) && promptFree && completionFree;
  });

  const seen = loadSeen();
  const freshModels = freeModels.filter((model) => !seen.has(model.id));

  console.log(`Katalog gratis: ${freeModels.length}; model baru: ${freshModels.length}.`);

  if (freshModels.length === 0) {
    console.log("Tidak ada model gratis baru.");
    return;
  }

  let sent = 0;
  for (let index = 0; index < freshModels.length; index += BATCH_SIZE) {
    const batch = freshModels.slice(index, index + BATCH_SIZE);
    await sendDiscord(batch);

    // Simpan setelah setiap batch sukses agar batch berikutnya tidak mengulang kiriman.
    for (const model of batch) seen.add(model.id);
    saveSeen(seen);
    sent += batch.length;
    console.log(`Berhasil mengirim ${sent}/${freshModels.length} model.`);
  }

  console.log("Pemeriksaan selesai.");
}

main().catch((error) => {
  console.error("Radar gagal:", error.message);
  process.exit(1);
});
