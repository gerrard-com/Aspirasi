module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, message: "Method tidak diizinkan." });
  }

  const { APPS_SCRIPT_URL, API_SECRET } = process.env;
  if (!APPS_SCRIPT_URL || !API_SECRET) {
    return res.status(500).json({ success: false, message: "Konfigurasi server belum lengkap." });
  }

  const isi = String((req.body && req.body.isi) || "").trim();
  const website = String((req.body && req.body.website) || "");

  // Honeypot sederhana untuk mengabaikan bot yang mengisi kolom tersembunyi.
  if (website) return res.status(200).json({ success: true });
  if (!isi) return res.status(400).json({ success: false, message: "Tulis aspirasi terlebih dahulu." });
  if (isi.length > 3000) return res.status(400).json({ success: false, message: "Maksimal 3.000 karakter." });

  try {
    const upstream = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ isi, token: API_SECRET }),
      redirect: "follow"
    });

    const raw = await upstream.text();
    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      throw new Error("Respons Google Apps Script tidak valid. Periksa URL dan deployment Web App.");
    }

    if (!upstream.ok || !result.success) {
      throw new Error(result.message || "Google Apps Script gagal menyimpan aspirasi.");
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Aspirasi submission error:", error);
    return res.status(502).json({
      success: false,
      message: error.message || "Gagal menghubungi Google Sheets."
    });
  }
};
