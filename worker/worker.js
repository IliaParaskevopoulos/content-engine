// techne generation backend: a Cloudflare Worker.
// Receives {prompt, web} from the page, keeps the API key secret and streams plain text back.
// Secrets/vars: ANTHROPIC_API_KEY (secret), ALLOWED_ORIGIN (e.g. https://iliaparaskevopoulos.github.io), MODEL (optional).
// Images: POST /image with {prompt, size}. Secrets/vars: OPENAI_API_KEY (secret), IMAGE_MODEL (optional, default gpt-image-2).
// Before launch: require sign-in, check and deduct credits here, and build prompts on the server
// so the endpoint can't be used as a free general-purpose AI proxy.

const MAX_PROMPT = 60000;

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
    const prompt = String(body?.prompt || '');
    if (!prompt.startsWith('You are techne')) return new Response('Unknown request', { status: 400, headers: cors });
    if (prompt.length > MAX_PROMPT) return new Response('Request too long', { status: 413, headers: cors });

    if (new URL(req.url).pathname.replace(/\/$/, '') === '/image') return image(body, prompt, env, cors);

    const payload = {
      model: env.MODEL || 'claude-sonnet-5-5',
      max_tokens: 8000,
      stream: true,
      messages: [{ role: 'user', content: prompt }]
    };
    // Web research: company look-ups, links the user pastes, news, competitors.
    // web_search_20260209 adds dynamic filtering and needs a Claude 4.6 or later model; use web_search_20250305 for older models.
    if (body.web) payload.tools = [{ type: env.WEB_TOOL || 'web_search_20260209', name: 'web_search', max_uses: 6 }];

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!upstream.ok || !upstream.body) return new Response('Generation failed (' + upstream.status + ')', { status: 502, headers: cors });

    // Turn the server-sent events into a plain text stream for the page.
    const { readable, writable } = new TransformStream();
    (async () => {
      const w = writable.getWriter(), enc = new TextEncoder(), dec = new TextDecoder();
      const rd = upstream.body.getReader();
      let buf = '';
      const sources = [];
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
              if (ev.type === 'content_block_start' && ev.content_block?.type === 'web_search_tool_result' && Array.isArray(ev.content_block.content))
                for (const r of ev.content_block.content) if (r?.url && sources.length < 12) sources.push({ url: r.url, title: r.title || r.url });
            } catch { /* keep-alives */ }
          }
        }
        // The page reads the sources after this marker and keeps them out of the text.
        if (sources.length) await w.write(enc.encode('\n<<<sources>>>' + JSON.stringify(sources)));
      } finally { await w.close(); }
    })();

    return new Response(readable, { headers: { ...cors, 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
};

// Photo-quality images for ads and posts. Returns {b64} (JPEG, base64).
const SIZES = new Set(['1024x1024', '1536x1024', '1024x1536']);
async function image(body, prompt, env, cors) {
  if (!env.OPENAI_API_KEY) return new Response('Images are not set up', { status: 501, headers: cors });
  if (prompt.length > 4000) return new Response('Request too long', { status: 413, headers: cors });
  const size = SIZES.has(body.size) ? body.size : '1024x1024';
  const r = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + env.OPENAI_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.IMAGE_MODEL || 'gpt-image-2', prompt: prompt.replace(/^You are techne\.\s*/, ''), size, quality: 'medium', output_format: 'jpeg', n: 1 })
  });
  if (!r.ok) return new Response('Image failed (' + r.status + ')', { status: 502, headers: cors });
  const j = await r.json();
  const b64 = j?.data?.[0]?.b64_json;
  if (!b64) return new Response('No image', { status: 502, headers: cors });
  return new Response(JSON.stringify({ b64 }), { headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
}
