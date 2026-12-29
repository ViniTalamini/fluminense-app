export default async function handler(req, res) {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    return res.status(200).json({ configured: false });
  }
  const FLU_ID = 124;
  const headers = { "x-apisports-key": apiKey };
  try {
    const [lastRes, nextRes, liveRes] = await Promise.all([
      fetch(`https://v3.football.api-sports.io/fixtures?team=${FLU_ID}&last=5`, { headers }),
      fetch(`https://v3.football.api-sports.io/fixtures?team=${FLU_ID}&next=5`, { headers }),
      fetch(`https://v3.football.api-sports.io/fixtures?team=${FLU_ID}&live=all`, { headers })
    ]);
    const [lastData, nextData, liveData] = await Promise.all([
      lastRes.json(), nextRes.json(), liveRes.json()
    ]);
    res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=900");
    return res.status(200).json({
      configured: true,
      updatedAt: new Date().toISOString(),
      liveMatches: Array.isArray(liveData.response) ? liveData.response : [],
      lastMatches: Array.isArray(lastData.response) ? lastData.response : [],
      nextMatches: Array.isArray(nextData.response) ? nextData.response : []
    });
  } catch (err) {
    return res.status(502).json({ configured: true, error: "Erro na API." });
  }
}
