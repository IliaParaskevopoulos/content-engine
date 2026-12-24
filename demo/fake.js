/* Demo-only stand-in for the generator: scripted, realistic answers for the recorded walkthrough. */
(() => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const RSA = {
    h: ["Stop Over-Ordering Stock", "Forecast Every Store's Sales", "Inventory Forecasting Software", "Smarter Spring Buying Starts Here Today", "Live in Two Weeks", "No Data Team Needed", "Spring Offer: 20% Off Annual", "Cut Overstock This Quarter", "Built for Mid-Size Retailers", "Ditch the Spreadsheets", "See Next Month's Demand", "Forecasts Per Store and SKU", "Plan Orders With Confidence", "Book a 20-Minute Demo", "Lumio Forecasting"],
    d: ["Lumio forecasts what each store will sell next month, so you order only what moves.", "Retailers cut overstock by about a fifth in the first quarter. Live in two weeks.", "No data team needed. See next month's demand for every store and product.", "Spring offer: 20% off annual plans until 31 March. Book a 20-minute demo today."],
    path: ["forecasting", "spring-offer"],
    _assumed: "The spring offer runs until 31 March.",
    _tips: ["Turn on auto-tagging so every click shows up in Google Analytics.", "Pin the offer headline to position 1 while the promo runs.", "Add the 31 March end date to one headline for urgency."]
  };
  const POST = {
    post: "Most retailers don't have a stock problem.\nThey have a forecasting problem.\n\nOrders get placed on last year's numbers and a gut feeling. Then the spring range sits in the back room until markdown.\n\nLumio forecasts what each store will sell next month. Retailers using it cut overstock by about a fifth in the first quarter, and they were live in two weeks, with no data team.\n\nThis spring, annual plans are 20% off.\n\nHow does your team plan orders today?",
    alt: ["Your spring range shouldn't end up in markdown.", "Spreadsheets can't see next month. Lumio can.", "Overstock is a forecasting problem, not a buying one."],
    fc: "Spring offer details and a 20-minute demo: lumio.example/spring-offer",
    ht: ["#Retail", "#InventoryManagement", "#Forecasting"],
    img: "A tidy store stockroom: overstocked boxes on the left, neat right-sized stock on the right. Soft daylight, purple accents. Text on image: Order what will sell.\nPrompt: photo of a retail stockroom, split composition, overstock left, right-sized stock right, soft daylight, purple accent, editorial style",
    _assumed: "",
    _tips: ["Put the UTM link in the first comment, not in the post.", "Post Tuesday to Thursday between 8 and 10 am, when ops leads scroll.", "Turn the overstock result into a carousel next week."]
  };
  function art(w, h){
    const box = (x, y, bw, bh, f) => `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${f}"/><rect x="${x + bw * .42}" y="${y}" width="${bw * .16}" height="${bh}" fill="#ffffff" opacity=".25"/>`;
    let messy = '', neat = '';
    const cols = ['#0f6e6e', '#13898a', '#0b5555', '#7fc4c4'];
    [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0.5,2],[1.5,2],[1,3]].forEach(([c, r], i) => { messy += `<g transform="rotate(${[-6,4,-3,7,-5,3,-8,6,-2][i]} ${150 + c * 105} ${h - 120 - r * 92})">${box(100 + c * 105, h - 160 - r * 92, 96, 84, cols[i % 4])}</g>`; });
    [[0,0],[1,0],[2,0],[0,1],[1,1]].forEach(([c, r]) => { neat += box(w - 430 + c * 106, h - 160 - r * 90, 96, 84, '#0f6e6e'); });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#e8f4f3"/><circle cx="${w * .5}" cy="${h * .1}" r="${h * .55}" fill="#d2eae8"/><rect x="0" y="${h - 76}" width="${w}" height="76" fill="#0b5555"/>${messy}${neat}<text x="${w * .5}" y="${h * .2}" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-size="${Math.round(h * .1)}" fill="#0b3b3b">Order what will sell.</text><text x="230" y="${h - 30}" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-size="22" fill="#e8f4f3">Last year's guess</text><text x="${w - 270}" y="${h - 30}" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-size="22" fill="#e8f4f3">Lumio's forecast</text></svg>`;
  }
  async function sample(prompt, o) {
    let out;
    const said = (prompt.match(/## The user says\n"([\s\S]*?)"\n/) || [])[1];
    if (/art director/.test(prompt)) {
      const m = prompt.match(/viewBox="0 0 (\d+) (\d+)"/) || [0, 1200, 628];
      await wait(2200); const text = art(+m[1], +m[2]); return {text};
    }
    if (said) {
      await wait(800);
      if (/google ads/i.test(said)) out = {action: "create", type: "Responsive search ad", topic: "Spring promo: 20% off annual plans", reply: "On it: a responsive search ad for your spring promo."};
      else if (/fix/i.test(said)) {
        const c = JSON.parse(prompt.match(/Current content \(JSON\):\n(.*)\n/)[1]);
        c.h = c.h.map(x => x === "Smarter Spring Buying Starts Here Today" ? "Smarter Spring Buying" : x);
        out = {action: "edit", reply: "Shortened one headline to 21 characters. Everything fits now.", content: c};
      } else if (/linkedin/i.test(said)) out = {action: "convert", to: "LinkedIn company post", reply: "Turning your ads into a LinkedIn post."};
      else out = {action: "answer", reply: "Sure."};
      const text = JSON.stringify(out); return {text};
    }
    out = /LinkedIn company post/.test(prompt) ? POST : RSA;
    const text = JSON.stringify(out);
    await wait(500);
    for (let i = 1; i <= 24; i++) { await wait(95); o && o.onText && o.onText({text: text.slice(0, Math.round(text.length * i / 24))}); }
    return {text};
  }
  sample.limits = async () => ({webSearch: false});
  try { localStorage.setItem('techne-user', JSON.stringify({email:'demo@lumio.example', left:10})); localStorage.setItem('techne-theme', 'light'); } catch (e) {}
  window.claude = {use: name => name === 'sample' ? sample : null};
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.innerHTML = '<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2l17 11-8 1.5L7 23z" fill="#1f1a1e" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;pointer-events:none;transform:translate(900px,500px)';
    const ring = document.createElement('div');
    ring.style.cssText = 'position:fixed;z-index:99998;pointer-events:none;width:34px;height:34px;border-radius:50%;background:rgba(242,184,220,.6);opacity:0;transform:translate(-50%,-50%)';
    document.body.append(ring, c);
    addEventListener('mousemove', e => { c.style.transform = `translate(${e.clientX - 2}px,${e.clientY - 2}px)`; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => { ring.style.opacity = 1; }, true);
    addEventListener('mouseup', () => setTimeout(() => { ring.style.opacity = 0; }, 120), true);
  });
})();
