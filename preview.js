/* techne live preview: renders a piece as it would look on its platform.
   TechnePreview.render(type, content, opts) -> HTML string
   opts: {co, svg, pics, rot, gen, more, busy:Set} */
(() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const br = s => esc(s).replace(/\n/g, '<br>');
function inl(s){ return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>').replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<u>$1</u>'); }
function md(src){
  const L = String(src || '').replace(/\r/g, '').split('\n'); let h = '', list = '';
  const close = () => { if (list) { h += `</${list}>`; list = ''; } };
  for (const l of L) {
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*)/))) { close(); h += `<h${m[1].length < 3 ? 3 : 4}>${inl(m[2])}</h${m[1].length < 3 ? 3 : 4}>`; }
    else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); h += '<ul>'; list = 'ul'; } h += `<li>${inl(m[1])}</li>`; }
    else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); h += '<ol>'; list = 'ol'; } h += `<li>${inl(m[1])}</li>`; }
    else if (/^\s*\|/.test(l)) { close(); if (!/^\s*\|[\s:|-]+\|\s*$/.test(l)) h += `<p class="trow">${l.trim().replace(/^\||\|$/g, '').split('|').map(c => `<span>${inl(c.trim())}</span>`).join('')}</p>`; }
    else if (l.trim()) { close(); h += `<p>${inl(l)}</p>`; }
    else close();
  }
  close(); return h;
}
const OVL = /text on (?:the )?image[^:]*:\s*["“]?([^\n"”]+)/i;
const overlay = s => { const m = String(s || '').match(OVL); return m ? m[1].replace(/[.]\s*$/, '').trim() : ''; };
const ratioOf = (label, d) => { if (d && String(label || '').includes(d.replace('/', ':'))) return d; const m = String(label || '').match(/(\d+(?:\.\d+)?):(\d+)/); return m ? `${m[1]}/${m[2]}` : d; };

function render(t, c, o){
  o = o || {}; c = c || {};
  const co = o.co || {}, name = co.name || 'Your company', ini = (name.trim()[0] || 'Y').toUpperCase(), gen = !!o.gen;
  const logo = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(co.logo || '') ? co.logo : '';
  const LG = (cls = '') => logo ? `<span class="logo ${cls} has"><img src="${logo}" alt=""></span>` : `<span class="logo ${cls}">${ini}</span>`;
  const site = (co.site || name.toLowerCase().replace(/[^a-z0-9]+/g, '') + '.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const F = k => t.fields.find(f => f.k === k);
  const one = keys => { for (const k of keys) { const f = F(k); if (!f || f.kind === 'g') continue; const v = c[k]; if (Array.isArray(v)) { if (v.length) return v[0] || ''; } else if (typeof v === 'string') return v; } return ''; };
  const list = keys => { for (const k of keys) { const f = F(k); if (f && f.kind !== 'g' && Array.isArray(c[k])) return c[k].filter(Boolean); } return []; };
  const group = keys => { for (const k of keys) { const f = F(k); if (f && f.kind === 'g') return {f, items:c[k] || []}; } return null; };
  const imgF = (pref) => (pref && t.fields.find(f => f.kind === 'i' && pref.test(f.l))) || t.fields.find(f => f.kind === 'i');
  const tx = (v, cls = '') => v ? `<span class="${cls}">${br(v)}</span>` : gen ? `<span class="${cls} sk"></span>` : '';
  const isAd = /Ads|Ad|Meta Ads|Search|Display|Demand|Performance|YouTube|Shopping|App|Microsoft/.test(t.p) || /\bad\b|ads\b/i.test(t.n);

  function visual(key, idx, ratio, brief, fallback){
    const id = key ? `${key}:${idx}` : '', busy = !!(o.busy && id && o.busy.has(id));
    const pic = o.pics && id && o.pics[id], svg = !pic && o.svg && id && o.svg[id];
    const src = pic && /^[A-Za-z0-9+/=]+$/.test(pic) ? `data:image/jpeg;base64,${pic}` : svg ? `data:image/svg+xml;base64,${svg}` : '';
    const has = !!src, v = `${esc(id)}:${esc(ratio)}`;
    const tools = key && !gen ? `<div class="vtools">${busy ? '<span class="vbusy">Creating image…</span>' : `<button type="button" data-a="mkimg" data-v="${v}" class="mkimg">${has ? 'New image' : 'Create image'}</button><button type="button" data-a="upimg" data-v="${v}" title="Use your own photo" aria-label="Use your own photo">Upload</button>${has ? `<button type="button" data-a="dlimg" data-v="${v}" title="Download image" aria-label="Download image">↓</button>` : ''}`}</div>` : '';
    if (has) return `<div class="vis ${busy ? 'busy' : ''}" style="aspect-ratio:${ratio}"><img alt="${esc(overlay(brief) || 'Visual')}" src="${src}">${tools}</div>`;
    const word = overlay(brief) || fallback || '';
    return `<div class="vis tpl ${busy ? 'busy' : ''}" style="aspect-ratio:${ratio}">${gen ? '' : `<b>${esc(word.slice(0, 60))}</b>`}${tools}</div>`;
  }
  const mainVisual = (ratio, fb, force) => { const f = imgF(); if (!f) return gen || force ? visual(null, 0, ratio, '', fb) : ''; const v = c[f.k]; return visual(f.k, 0, ratioOf(f.l, ratio), Array.isArray(v) ? v[0] : v, fb); };
  const carousel = g => `<div class="car">${(gen && !g.items.length ? [{}, {}, {}] : g.items).map((it, i) => {
    const ik = g.f.sub.find(s => s.kind === 'i'), hk = g.f.sub.find(s => s.kind !== 'i');
    return `<div class="cc">${visual(ik ? `${g.f.k}.${ik.k}` : null, i, '1/1', ik ? it[ik.k] : '', hk ? it[hk.k] : '')}<div class="cct">${tx(hk ? it[hk.k] : '', 'b')}${g.f.sub[1] && g.f.sub[1] !== ik && g.f.sub[1].kind !== 'i' ? tx(it[g.f.sub[1].k], 'sm') : ''}</div></div>`; }).join('')}</div>`;

  /* ---- templates ---- */
  function feed(){
    const intro = one(['post','intro','pt','cap','txt','p','b','msg','open','body']), head = one(['h','t','name','subj','hh','sh']), desc = one(['d','det','teaser']);
    const cta = one(['cta','btn']) || (isAd ? 'Learn more' : ''), tags = list(['ht']).join(' '), fc = one(['fc']), poll = list(['o']), q = one(['q']);
    const g = group(['cards','slides','fr','pages','ix']);
    const sub = t.g === 'liads' ? 'Promoted' : t.g === 'meta' ? 'Sponsored' : t.g === 'social' ? '@' + name.toLowerCase().replace(/[^a-z0-9]+/g, '') : '1h';
    const long = intro.length > 210 && !o.more;
    const media = g ? carousel(g) : poll.length ? `<div class="poll"><b>${esc(q)}</b>${poll.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : mainVisual(t.g === 'meta' || t.g === 'ig' ? '1/1' : '1.91/1', head || intro.split('\n')[0]);
    return `<div class="pv feed"><div class="fhd">${LG()}<div><b>${esc(name)}</b><small>${sub}</small></div></div>
      <div class="ftx ${long ? 'clamp' : ''}">${tx(intro)}${tags ? `<span class="tag2"> ${esc(tags)}</span>` : ''}</div>${long ? '<button type="button" class="more" data-a="more">…see more</button>' : ''}
      ${media}
      ${isAd && (head || desc || gen) ? `<div class="fbar"><div>${tx(head, 'b')}${tx(desc, 'sm')}</div>${cta ? `<span class="fcta">${esc(cta)}</span>` : ''}</div>` : ''}
      <div class="fact"><span>Like</span><span>Comment</span><span>Share</span><span>Send</span></div>
      ${fc ? `<div class="fcm">${LG('s')}<p><b>${esc(name)}</b> ${br(fc)}</p></div>` : ''}</div>`;
  }
  function phone(){
    const hook = one(['hook','ost','cover','t','txt','h']), cap = one(['cap','txt','pt','intro']), cta = one(['cta']), scr = one(['scr']);
    const g = group(['fr','cards','scenes','frames']);
    const first = g && g.items[0] ? Object.values(g.items[0]).find(Boolean) : '';
    return `<div class="pv phwrap"><div class="phone"><div class="scr">${mainVisual('9/16', hook || first)}<div class="ov">${tx(hook || first, 'b')}</div>
      <div class="pcap"><b>${esc(name)}</b>${tx(cap, 'sm')}${cta ? `<span class="fcta">${esc(cta)}</span>` : ''}</div></div></div>
      ${scr ? `<div class="pscript"><h4>Script</h4>${md(scr)}</div>` : g ? `<div class="pscript"><h4>${esc(g.f.l)}</h4>${g.items.map((it, i) => `<p><b>${i + 1}.</b> ${g.f.sub.map(s => esc(it[s.k])).filter(Boolean).join(' · ')}</p>`).join('')}</div>` : ''}</div>`;
  }
  function search(){
    const H = list(['h']), D = list(['d']), P = list(['path']), r = o.rot || 0;
    const hs = H.length ? [0, 1, 2].map(i => H[(r * 3 + i) % H.length]).filter((x, i, a) => a.indexOf(x) === i) : [];
    const sl = group(['sl']), co2 = list(['co']), ss = list(['ss']), ssh = one(['ssh']), pr = group(['pr']);
    const head = hs.join(' | ') || one(['h','occ','item']) || (gen ? '' : `${name} | ${co.cat || 'Official site'}`);
    return `<div class="pv serp"><div class="sbar"><span>${esc(o.topic || co.cat || name)}</span></div>
      <div class="sres"><div class="sp">Sponsored</div><div class="surl"><span class="fav">${ini}</span><div><b>${esc(name)}</b><small>https://${esc(site)}${P.length ? ' › ' + P.map(esc).join(' › ') : ''}</small></div></div>
      ${tx(head, 'stl')}${tx(D.slice(0, 2).join(' ') || one(['d','off','terms']), 'sd')}
      ${co2.length ? `<p class="sx">${co2.slice(0, 4).map(esc).join(' · ')}</p>` : ''}${ss.length ? `<p class="sx"><b>${esc(ssh || 'Types')}:</b> ${ss.slice(0, 5).map(esc).join(', ')}</p>` : ''}
      ${sl && sl.items.length ? `<div class="sl">${sl.items.slice(0, 4).map(x => `<div><u>${esc(x.t)}</u><small>${esc(x.d1)}</small></div>`).join('')}</div>` : ''}
      ${pr && pr.items.length ? `<div class="spr">${pr.items.map(x => `<div><small>${esc(x.h)}</small><b>${esc(x.p)}</b><small>${esc(x.d)}</small></div>`).join('')}</div>` : ''}</div>
      <div class="sorg"><i></i><i></i><i></i></div>${H.length > 3 ? '<button type="button" class="mini rot" data-a="shuffle">Show another combination</button>' : ''}</div>`;
  }
  function display(){
    const head = one(['lh','h','sh','t']), short = one(['sh','h']), desc = one(['d','b']), bn = one(['bn']) || name, cta = one(['cta']) || 'Learn more';
    const lsF = imgF(/1\.91|landscape|16:9/i), sqF = t.fields.find(f => f.kind === 'i' && /1:1|square/i.test(f.l) && f !== lsF), ptF = t.fields.find(f => f.kind === 'i' && /4:5|portrait|9:16/i.test(f.l) && f !== lsF);
    const V = (f, r, fb) => f ? visual(f.k, 0, ratioOf(f.l, r), Array.isArray(c[f.k]) ? c[f.k][0] : c[f.k], fb) : visual(null, 0, r, '', fb);
    const g = group(['cards']);
    return `<div class="pv disp"><div class="dbig">${g ? carousel(g) : V(lsF, '1.91/1', head)}<div class="dtx">${tx(head, 'b')}${tx(desc, 'sm')}<div class="dft">${LG('s')}<small>${esc(bn)}</small><span class="fcta">${esc(cta)}</span></div></div></div>
      ${sqF || ptF ? `<div class="drow">${sqF ? `<div class="dsq">${V(sqF, '1/1', short)}${tx(short, 'b')}</div>` : ''}${ptF ? `<div class="dsq">${V(ptF, '4/5', short)}${tx(short, 'b')}</div>` : ''}</div>` : ''}</div>`;
  }
  function yt(){
    const head = one(['h','t','lh']), cta = one(['cta']) || 'Learn more', scr = one(['scr','hook']) || list(['scr']).join('\n\n');
    return `<div class="pv ytw"><div class="yt">${mainVisual('16/9', head)}<span class="adchip">Ad · Skip in 5</span><div class="ybar">${LG('s')}${tx(head, 'b')}<span class="fcta">${esc(cta)}</span></div></div>
      ${scr ? `<div class="pscript"><h4>Script</h4>${md(scr)}</div>` : ''}${list(['d','ch']).length ? `<div class="pscript">${list(['d','ch']).map(x => `<p>${br(x)}</p>`).join('')}</div>` : ''}</div>`;
  }
  function email(){
    const g = group(['emails','pairs']);
    const one1 = (subj, pre, body, cta) => `<div class="mail"><div class="inbox">${LG('s')}<div><b>${esc(name)}</b>${tx(subj, 'b2')}${tx(pre, 'sm')}</div></div>${body || gen ? `<div class="mbody">${body ? md(body) : '<span class="sk"></span><span class="sk"></span><span class="sk"></span>'}${cta ? `<span class="mbtn">${esc(cta)}</span>` : ''}</div>` : ''}</div>`;
    if (g && g.items.length) return `<div class="pv mails">${g.items.map(it => `${it.day || it.when ? `<div class="when">${esc(it.day || it.when)}</div>` : ''}${one1(it.subj || it.s, it.pre || it.p || it.goal || it.use, it.b, '')}`).join('')}</div>`;
    return `<div class="pv mails">${one1(one(['subj']), one(['pre']), one(['body','b','take']) || (group(['stories']) ? group(['stories']).items.map(s => `**${s.h}**\n${s.w}`).join('\n\n') : ''), one(['cta']))}</div>`;
  }
  function msg(){
    const n = t.n.toLowerCase();
    if (/push/.test(n)) { const g = group(['pn']); return `<div class="pv phwrap"><div class="phone lock"><div class="scr"><div class="clock">9:41</div>${(g ? g.items : []).map(x => `<div class="push">${LG('s')}<div><b>${esc(x.t)}</b><small>${esc(x.b)}</small></div></div>`).join('')}</div></div></div>`; }
    const bubbles = /sms/.test(n) ? list(['sms']) : [one(['h']), one(['body','b']), one(['foot'])].filter(Boolean);
    const btns = list(['btn','cta']);
    return `<div class="pv phwrap"><div class="phone chatp"><div class="scr"><div class="chd">${LG('s')}<b>${esc(name)}</b></div>${bubbles.map(b => `<div class="bub">${br(b)}</div>`).join('') || (gen ? '<div class="bub"><span class="sk"></span></div>' : '')}${btns.map(b => `<div class="qb">${esc(b)}</div>`).join('')}</div></div></div>`;
  }
  function msgad(){
    if (/lead gen/i.test(t.n)) return `<div class="pv form1"><div class="fhd">${LG()}<div><b>${esc(name)}</b><small>Form</small></div></div>${tx(one(['h']), 'b big')}${tx(one(['det']), 'sm')}${['First name','Last name','Work email','Company'].concat(list(['q'])).map(x => `<div class="fld"><small>${esc(x)}</small><i></i></div>`).join('')}<span class="fcta wide">Submit</span>${tx(one(['th']), 'sm')}</div>`;
    const btns = list(['btn','cta']), g = group(['follow']);
    return `<div class="pv inmail"><div class="fhd">${LG()}<div><b>${esc(name)}</b><small>Sponsored message</small></div></div>${tx(one(['subj']), 'b')}<div class="mt">${br(one(['open','body','msg']))}</div><div class="btns">${btns.map(b => `<span class="fcta">${esc(b)}</span>`).join('')}</div>
      ${g ? g.items.map(x => `<div class="fu"><small>After “${esc(x.b)}”</small><p>${br(x.m)}</p></div>`).join('') : ''}${imgF() ? mainVisual('6/5', '') : ''}</div>`;
  }
  function web(){
    const h1 = one(['hh','h','t']), sub = one(['hs','sub','sum','def']), ctas = list(['cta']).slice(0, 2);
    const sec = group(['sec','ben','steps','vals','why','plans','learn']), faq = group(['faq']), specs = list(['spec','learn','ben','next','proc']), story = one(['story','b','body']);
    return `<div class="pv brw"><div class="bbar"><i></i><i></i><i></i><span>${esc(site)}</span></div><div class="page">
      <div class="hero2">${tx(h1, 'h')}${tx(sub, 'sm')}<div class="ctas">${(ctas.length ? ctas : gen ? [''] : ['Get started']).map((x, i) => `<span class="${i ? 'ghost2' : 'fcta'}">${esc(x)}</span>`).join('')}</div>${one(['proof']) ? `<p class="proof">${esc(one(['proof']))}</p>` : ''}</div>
      ${sec && sec.items.length ? `<div class="cols">${sec.items.map(it => `<div>${g2(sec.f, it)}</div>`).join('')}</div>` : specs.length ? `<ul class="specs">${specs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${story ? `<div class="story">${md(story)}</div>` : ''}${one(['form']) ? `<div class="formb"><b>${esc(one(['form']))}</b><i></i><i></i><span class="fcta">${esc(ctas[0] || 'Send')}</span></div>` : ''}
      ${faq && faq.items.length ? `<div class="faq">${faq.items.map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('')}</div>` : ''}</div></div>`;
  }
  const g2 = (f, it) => f.sub.map((s, i) => it[s.k] ? (i ? `<p>${br(it[s.k])}</p>` : `<b>${esc(it[s.k])}</b>`) : '').join('');
  function seo(){
    const title = one(['t','q']), meta = one(['meta','def','ans']), slug2 = one(['slug']) || (title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50);
    const intro = one(['intro']), body = one(['body']), steps = group(['steps','items']), faq = group(['faq']), toc = list(['toc','facts']);
    return `<div class="pv serp2"><div class="snip"><div class="surl"><span class="fav">${ini}</span><div><b>${esc(name)}</b><small>https://${esc(site)}/${esc(slug2)}</small></div></div>${tx(title, 'stl')}${tx(meta, 'sd')}</div>
      <div class="art">${tx(title, 'h')}${intro ? md(intro) : ''}${toc.length ? `<ul>${toc.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${body ? md(body) : gen ? '<span class="sk"></span><span class="sk"></span><span class="sk"></span>' : ''}
      ${steps ? steps.items.map((it, i) => `<h4>${steps.f.k === 'steps' ? `Step ${i + 1}: ` : `${i + 1}. `}${esc(it.h)}</h4>${md(it.b)}`).join('') : ''}${one(['outro']) ? md(one(['outro'])) : ''}
      ${faq && faq.items.length ? `<h3>FAQ</h3>${faq.items.map(x => `<h4>${esc(x.q)}</h4><p>${esc(x.a)}</p>`).join('')}` : ''}</div></div>`;
  }
  function story(){
    const g = group(['scenes','frames','moments','steps']);
    return `<div class="pv sb"><div class="frames">${(g ? g.items : []).map((it, i) => { const vk = g.f.sub.find(s => s.kind === 'i'); const txt = it.ost || it.t || it.show || it.say || it.vo || '';
      return `<div class="frm">${visual(vk ? `${g.f.k}.${vk.k}` : null, i, '16/9', vk ? it[vk.k] : '', it.ost || it.t || '')}<small>${esc(it.t && /^\d|s$/.test(it.t) ? it.t : `Scene ${i + 1}`)}</small><p>${esc(it.vo || it.say || it.show || txt)}</p></div>`; }).join('') || (gen ? '<div class="frm"><span class="sk"></span></div>' : '')}</div></div>`;
  }
  function print(){
    const n = t.n.toLowerCase();
    if (/brochure/.test(n)) { const g = group(['panels']); return `<div class="pv broch">${(g ? g.items : [{}, {}, {}, {}, {}, {}]).map((it, i) => `<div class="pnl">${i % 3 === 0 ? visual(g ? 'panels.img' : null, i, '4/3', it.img || '', it.h || '') : ''}${tx(it.h, 'b')}${tx(it.b, 'sm')}</div>`).join('')}</div>`; }
    const ratio = /billboard/.test(n) ? '3/1' : /postcard/.test(n) ? '3/2' : /poster/.test(n) ? '2/3' : '1/1.414';
    const head = one(['h','front']), sub = one(['sub','back','det']), ben = list(['ben','h']).slice(/flyer/.test(n) ? 0 : 1), cta = one(['cta']);
    const vf = imgF();
    return `<div class="pv printw"><div class="sheet" style="aspect-ratio:${ratio}">${vf ? visual(vf.k, 0, ratio, Array.isArray(c[vf.k]) ? c[vf.k][0] : c[vf.k], '') : ''}<div class="sheet-tx">${tx(head, 'h')}${tx(sub, 'sm')}${/flyer/.test(n) && ben.length ? `<ul>${ben.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${cta ? `<span class="fcta">${esc(cta)}</span>` : ''}</div></div></div>`;
  }
  function listing(){
    const n = t.n.toLowerCase(), app = /app store|google play|in-app|update notes/.test(n);
    const title = one(['t','n','pt']), subt = one(['sub','sd','ih','short']), bullets = list(['b','bul','ph','ss','kw']), desc = one(['d','fd','pd','long','promo','notes','ld','intro','seo']);
    if (app) return `<div class="pv store"><div class="sh"><span class="appi">${ini}</span><div>${tx(title || name, 'b')}${tx(subt, 'sm')}<span class="fcta">Get</span></div></div><div class="shots">${(list(['ss']).length ? list(['ss']) : ['', '', '']).slice(0, 4).map((x, i) => `<div class="shot">${visual(null, i, '9/16', '', x)}</div>`).join('')}</div>${desc ? `<div class="sdesc">${md(desc)}</div>` : ''}</div>`;
    const mods = group(['mods']);
    return `<div class="pv prod"><div class="pimg">${mainVisual('1/1', title, true)}</div><div class="pinfo">${tx(title, 'h')}${tx(subt, 'sm')}<div class="stars">★★★★★</div>${bullets.length ? `<ul>${bullets.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<span class="fcta">Add to basket</span></div>
      ${desc ? `<div class="pdesc">${md(desc)}</div>` : ''}${mods ? mods.items.map((m, i) => `<div class="mod">${visual('mods.img', i, '3/1', m.img, m.h)}<b>${esc(m.h)}</b><p>${esc(m.b)}</p></div>`).join('') : ''}</div>`;
  }
  function doc(){
    return `<div class="pv doc"><div class="dh">${LG('s')}<div><b>${esc(t.n)}</b><small>${esc(name)}</small></div></div>${t.fields.map(f => { const v = c[f.k];
      let b = '';
      if (f.kind === 'g') b = (v || []).map((it, i) => `<div class="dg"><span>${i + 1}</span><div>${f.sub.map(s => it[s.k] ? `<p><b>${esc(s.l)}:</b> ${s.kind === 'i' ? `<i>${esc(it[s.k])}</i>` : br(it[s.k])}</p>` : '').join('')}</div></div>`).join('');
      else if (Array.isArray(v)) b = v.length ? `<ul>${v.map(x => `<li>${br(x)}</li>`).join('')}</ul>` : '';
      else b = v ? (f.kind === 'm' ? md(v) : f.kind === 'i' ? `<p class="brief">${br(v)}</p>` : `<p>${br(v)}</p>`) : '';
      return b || gen ? `<section><h4>${esc(f.l)}</h4>${b || '<span class="sk"></span>'}</section>` : ''; }).join('')}</div>`;
  }

  const n = t.n.toLowerCase(), g = t.g, keys = t.fields.map(f => f.k);
  let k = 'doc';
  if (['liads','linkedin','meta','social','ig'].includes(g)) {
    if (/lead gen|conversation|message ad|click-to-message/.test(n)) k = 'msgad';
    else if (/reel|stories|vertical video/.test(n)) k = 'phone';
    else if (/connected tv/.test(n)) k = 'yt';
    else if (/company page|profile|about|bio|text ad|spotlight|follower|event ad|job ad|calendar|lead gen/.test(n)) k = /text ad|spotlight|follower|event ad|job ad/.test(n) ? 'feed' : 'doc';
    else k = 'feed';
  } else if (g === 'short') k = /channel about|creator brief|ugc/.test(n) ? 'doc' : /youtube video$/.test(n) ? 'yt' : 'phone';
  else if (g === 'google' || g === 'ms') k = /shorts/.test(n) ? 'phone' : /youtube/.test(n) ? 'yt' : /shopping/.test(n) ? 'listing' : /keyword plan|profile description|search image/.test(n) ? 'doc' : /business profile post/.test(n) ? 'feed' : /display|demand gen|performance max|audience|multimedia|app campaign/.test(n) ? 'display' : 'search';
  else if (g === 'email') k = /sms|whatsapp|push|in-app/.test(n) ? 'msg' : 'email';
  else if (g === 'web') k = /alt text|microcopy/.test(n) ? 'doc' : 'web';
  else if (g === 'seo') k = /landing page/.test(n) ? 'web' : /cluster|keyword strategy|refresh|meta titles/.test(n) ? 'doc' : 'seo';
  else if (g === 'video') k = keys.some(x => ['scenes','frames','moments'].includes(x)) || /tutorial/.test(n) ? 'story' : 'doc';
  else if (g === 'print') k = /flyer|poster|billboard|postcard|brochure/.test(n) ? 'print' : 'doc';
  else if (g === 'amazon' || g === 'apps') k = /sponsored display|sponsored brands/.test(n) ? 'display' : 'listing';
  else if (g === 'ecom') k = /product description|collection/.test(n) ? 'listing' : 'doc';
  else if (g === 'lead') k = /landing page/.test(n) ? 'web' : 'doc';
  else if (g === 'hr') k = /careers page/.test(n) ? 'web' : /posts|advocacy/.test(n) ? 'doc' : 'doc';
  const T = {feed, phone, search, display, yt, email, msg, msgad, web, seo, story, print, listing, doc};
  return T[k]();
}
window.TechnePreview = {render};
})();
