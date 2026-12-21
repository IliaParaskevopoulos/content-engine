// techne generation backend: a Cloudflare Worker.
// It keeps the API key secret, builds the prompt on the server and streams plain text back to the page.
// Secrets/vars: ANTHROPIC_API_KEY (secret), ALLOWED_ORIGIN (e.g. https://iliaparaskevopoulos.github.io), MODEL (optional).
// Next steps before launch: sign-in, credits per plan (e.g. Supabase) and Stripe billing; check credits here before calling the model.

const cut = (s, n) => String(s ?? '').slice(0, n);

function buildPrompt(b) {
  const c = b.company || {};
  const voice = Array.isArray(c.voice) && c.voice.length ? c.voice.map(v => cut(v, 20)).join(', ').toLowerCase() : 'plain-spoken';
  const proof = cut(c.proof, 1500).split('\n').map(x => x.trim()).filter(Boolean);
  return `You are techne, a senior marketing content writer. Write the deliverable below for this company.

## Company brief
- Company: ${cut(c.name, 120)}${c.site ? ' (' + cut(c.site, 120) + ')' : ''}
- Category: ${cut(c.cat, 200) || 'not given'}
- What we sell: ${cut(c.sells, 400)}
- Industry: ${cut(c.ind, 80)}
- Who we sell to: ${cut(c.aud, 300)}
- Voice: ${voice}
- Competitors and alternatives: ${cut(c.rivals, 300) || 'not given'}
- Proof points (use only these):
${proof.length ? proof.map(x => '  - ' + x).join('\n') : '  - none given'}

## Deliverable: ${cut(b.type, 80)}
${cut(b.format, 800)}

## Input
- Topic or goal: ${cut(b.topic, 1000).trim() || 'Not given. Pick the strongest topic for these buyers and state it in one line at the top.'}
- Notes or material: ${cut(b.notes, 12000).trim() || 'none'}
- Length: ${cut(b.length, 20)}${b.revision ? '\n- Revision: ' + cut(b.revision, 300) : ''}

## Rules
- Write in ${cut(c.lang, 30) || 'English'}, in a ${voice} voice. Plain words, short sentences, no buzzwords.
- Never invent numbers, customers, quotes, awards or certifications. Where one is needed, write [needs proof].
- Do not ask questions. If something is missing, make a sensible assumption and list it in one line at the end, starting with "Assumed:".
- Output only the deliverable, in Markdown. No preamble.`;
}

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type'
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: cors });

    let body;
    try { body = await req.json(); } catch { return new Response('Bad JSON', { status: 400, headers: cors }); }
    if (!body?.company?.name || !body?.type) return new Response('Missing company or type', { status: 400, headers: cors });

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: env.MODEL || 'claude-sonnet-5-5',
        max_tokens: 4000,
        stream: true,
        messages: [{ role: 'user', content: buildPrompt(body) }]
      })
    });
    if (!upstream.ok || !upstream.body) return new Response('Generation failed (' + upstream.status + ')', { status: 502, headers: cors });

    // Turn the server-sent events into a plain text stream for the page.
    const { readable, writable } = new TransformStream();
    (async () => {
      const w = writable.getWriter(), enc = new TextEncoder(), dec = new TextDecoder();
      const rd = upstream.body.getReader();
      let buf = '';
      try {
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop();
          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            try {
              const ev = JSON.parse(line.slice(5));
              if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') await w.write(enc.encode(ev.delta.text));
            } catch { /* ignore keep-alives */ }
          }
        }
      } finally { await w.close(); }
    })();

    return new Response(readable, { headers: { ...cors, 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
};
