module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { resume, jd } = req.body || {};
  if (!resume || !jd || typeof jd !== 'string' || jd.trim().length < 20) {
    res.status(400).json({ error: 'Missing resume or job description.' });
    return;
  }

  const apiKey = process.env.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;
  if (!apiKey) {
    res.status(500).json({ error: 'Server is not configured with an API key. Set NVIDIA_API_KEY in your deployment settings.' });
    return;
  }

  const prompt = `You are a careful, honest resume-tailoring assistant. You will be given a candidate's RESUME (as JSON) and a JOB DESCRIPTION (as text). Your job:

1. Rewrite each experience entry's bullets to better mirror the language, priorities, and quantifiable-impact style of the job description — but NEVER invent facts, numbers, employers, or skills the candidate didn't state. Only rephrase, reorder, or re-emphasize what's already true. Where you incorporate a term that also appears in the JD, keep it as plain matching text (do not add markdown).
2. Identify up to 6 important keywords/skills/tools from the JD that are NOT clearly present in the resume. For each, give a short reason it matters for this role.
3. Give a rough alignment score from 0-100 for how well the CURRENT (untailored) resume matches the JD, and a one-sentence note explaining the score.

Return ONLY valid JSON — no markdown code fences, no preamble, no explanation before or after — matching exactly this shape:
{
  "match_score": number,
  "match_note": string,
  "missing_keywords": [{"keyword": string, "reason": string}],
  "experience": [{"title": string, "company": string, "bullets": [string]}],
  "summary": string
}

The "experience" array must have the same number of entries, in the same order, as the input resume's experience array. The "summary" field should be a tailored 2-3 sentence professional summary for this specific job (write one even if the candidate didn't provide one).

RESUME:
${JSON.stringify(resume, null, 2)}

JOB DESCRIPTION:
${jd}`;

  try {
    const upstream = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'meta/llama-3.3-70b-instruct',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 4000,
        temperature: 0.4
      })
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      res.status(502).json({ error: (data.error && data.error.message) || 'The AI service returned an error.' });
      return;
    }

    const text = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
      res.status(502).json({ error: 'The AI response did not contain readable results.' });
      return;
    }

    let result;
    try {
      result = JSON.parse(text.slice(start, end + 1));
    } catch (parseErr) {
      res.status(502).json({ error: 'Could not parse the AI response.' });
      return;
    }

    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Unexpected server error.' });
  }
}
