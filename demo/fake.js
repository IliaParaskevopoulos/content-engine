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
  async function sample(prompt, o) {
    let out;
    const said = (prompt.match(/## The user says\n"([\s\S]*?)"\n/) || [])[1];
    if (said) {
      await wait(800);
      if (/google ads/i.test(said)) out = {action: "create", type: "Responsive search ad", topic: "Spring promo: 20% off annual plans", reply: "On it: a responsive search ad for your spring promo."};
      else if (/fix/i.test(said)) {
        const c = JSON.parse(prompt.match(/Current content \(JSON\):\n(.*)\n/)[1]);
        c.h = c.h.map(x => x === "Smarter Spring Buying Starts Here Today" ? "Smarter Spring Buying" : x);
        out = {action: "edit", reply: "Shortened one headline to 21 characters. Everything fits now.", content: c};
      } else if (/linkedin/i.test(said)) out = {action: "convert", to: "LinkedIn company post", reply: "Turning your ads into a LinkedIn post."};
      else out = {action: "answer", reply: "Sure."};
    } else {
      await wait(1700);
      out = /LinkedIn company post/.test(prompt) ? POST : RSA;
    }
    const text = JSON.stringify(out);
    o && o.onText && o.onText({text});
    return {text};
  }
  sample.limits = async () => ({webSearch: false});
  try { localStorage.setItem('techne-user', JSON.stringify({email:'demo@lumio.example', left:10})); localStorage.setItem('techne-theme', 'light'); } catch (e) {}
  window.claude = {use: name => Promise.resolve(name === 'sample' ? sample : null)};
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
