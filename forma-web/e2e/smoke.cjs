// End-to-end smoke test. Start the app (npm run dev), then: node e2e/smoke.cjs
// Requires Playwright (npm i -D playwright && npx playwright install chromium).
const { chromium } = require('playwright');
const base = process.env.BASE_URL || 'http://localhost:5173';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };

  await p.goto(base + '/product/helix-vase');
  await p.getByRole('radio', { name: 'Sage' }).click();
  await p.getByRole('button', { name: 'Increase quantity' }).first().click();
  await p.locator('.pdp__add').click();
  await p.waitForTimeout(700);
  ok(await p.locator('.drawer--end.is-open').count() === 1, 'drawer opens on add');
  ok((await p.locator('.header__count').textContent()) === '2', 'cart count = 2');
  
  // change qty in drawer
  await p.locator('.cdrawer .qty__btn').last().click();
  ok((await p.locator('.header__count').textContent()) === '3', 'qty increment in drawer');
  await p.keyboard.press('Escape');

  // quick add from shop
  await p.goto(base + '/shop?category=gaming');
  ok(await p.locator('.pcard').count() === 4, 'category filter (gaming=4)');
  await p.locator('.pcard').first().hover();
  await p.locator('.pcard__quick').first().click();
  await p.waitForTimeout(300);
  ok((await p.locator('.header__count').textContent()) === '4', 'quick add');
  await p.keyboard.press('Escape');
  // search
  await p.goto(base + '/shop?q=vase');
  ok(await p.locator('.pcard').count() >= 1, 'search vase: ' + await p.locator('.pcard').count());
  await p.goto(base + '/shop?q=zzzz');
  ok(await p.locator('.empty').count() === 1, 'empty search state');
  await p.goto(base + '/shop?sort=price-asc');
  const prices = await p.locator('.pcard .price__current').allTextContents();
  const nums = prices.map(t => +t.replace(/[^\d.]/g, ''));
  ok(nums.every((n, i) => i === 0 || nums[i - 1] <= n), 'sort price asc');

  // cart page + promo
  await p.goto(base + '/cart');
  await p.getByPlaceholder('Promo code').fill('forma10');
  await p.getByRole('button', { name: 'Apply' }).click();
  ok(await p.locator('.promo--applied').count() === 1, 'promo applied');
  

  // checkout
  await p.goto(base + '/checkout');
  await p.getByRole('button', { name: /Continue to shipping/ }).click();
  ok(await p.locator('.field__error').count() > 3, 'validation errors shown');
  await p.fill('#co-email', 'dana@example.com');
  await p.fill('#co-phone', '050-1234567');
  await p.fill('#co-firstName', 'Dana');
  await p.fill('#co-lastName', 'Levi');
  await p.fill('#co-address', 'Rothschild Blvd 1');
  await p.fill('#co-city', 'Tel Aviv');
  await p.fill('#co-postalCode', '6578901');
  await p.getByRole('button', { name: /Continue to shipping/ }).click();
  await p.locator('.option', { hasText: 'Express' }).click();
  await p.getByRole('button', { name: /Continue to payment/ }).click();
  await p.locator('.option', { hasText: 'Bit' }).click();
  
  await p.getByRole('button', { name: /Place demo order/ }).click();
  await p.waitForURL(/\/order\//, { timeout: 5000 });
  await p.waitForTimeout(1200);
  ok(await p.getByText('Thank you, Dana!').count() === 1, 'order confirmation');
  ok(await p.locator('.header__count').count() === 0, 'cart cleared');
  
  await p.reload();
  ok(await p.getByText('Thank you, Dana!').count() === 1, 'order persists on reload');

  // custom
  await p.goto(base + '/custom');
  await p.getByRole('button', { name: /Submit demo request/ }).click();
  ok(await p.locator('.custom-form .field__error').count() >= 3, 'custom validation');
  await p.fill('#cu-name', 'Dana');
  await p.fill('#cu-email', 'dana@example.com');
  await p.fill('#cu-description', 'A replacement knob for my vintage radio, 30mm wide.');
  await p.fill('.dims input >> nth=0', '30');
  await p.getByRole('button', { name: /Submit demo request/ }).click();
  await p.waitForTimeout(1600);
  ok(await p.getByText('Request received').count() === 1, 'custom request success');
  

  // language switch
  await p.goto(base + '/');
  await p.locator('.header .lang button[lang=he]').click();
  ok(await p.evaluate(() => document.documentElement.dir) === 'rtl', 'RTL on Hebrew');
  // legal & 404
  for (const s of ['privacy', 'terms', 'shipping', 'returns', 'cookies']) {
    await p.goto(base + '/legal/' + s);
    ok(await p.locator('.legal__notice').count() === 1, 'legal ' + s);
  }
  await p.goto(base + '/nope');
  ok(await p.locator('.notfound').count() === 1, '404 page');
  await p.goto(base + '/product/nope');
  ok(await p.locator('.notfound').count() === 1, 'product 404');

  // all internal links resolve
  const links = new Set();
  for (const path of ['/', '/shop', '/about', '/custom', '/product/helix-vase']) {
    await p.goto(base + path);
    (await p.$$eval('a[href^="/"]', as => as.map(a => a.getAttribute('href')))).forEach(h => links.add(h));
  }
  let broken = [];
  for (const h of links) {
    await p.goto(base + h);
    if (await p.locator('.notfound').count()) broken.push(h);
  }
  ok(broken.length === 0, `internal links (${links.size}) broken: ${broken.join(',')}`);
  console.log("console errors:", errs.length ? errs : "none");
  if (errs.length) process.exitCode = 1;
  await b.close();
})();
