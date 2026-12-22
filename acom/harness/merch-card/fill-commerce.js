// Test pages only: stands in for M@S's commerce.js, which on adobe.com writes each price and points
// each button at checkout. Prices are the live page's (prices.json); buttons get href="#".
export default async function fill(block) {
  const { prices } = await fetch(new URL('./prices.json', import.meta.url)).then((r) => r.json());
  for (const card of block.querySelectorAll('.acom-merch-card-item')) {
    const price = prices[card.querySelector('.acom-merch-card-name')?.textContent.trim()];
    const span = card.querySelector('.acom-price-group [is="inline-price"]');
    if (price && span) span.innerHTML = `${price[2] ? `<span class="price-strikethrough"><s>${price[2]}</s></span> ` : ''}<span class="price">${price[0]}</span><span class="price-plan-type">${price[1]}</span>`;
    card.querySelectorAll('.acom-merch-card-ctas a:not([href])').forEach((a) => a.setAttribute('href', '#'));
  }
}
