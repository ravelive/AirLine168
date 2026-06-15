const form = document.querySelector('#search-form');
const results = document.querySelector('#results');
const statusBadge = document.querySelector('#status');
const errors = document.querySelector('#errors');
const departureDate = form.elements.departureDate;

const defaultDeparture = new Date();
defaultDeparture.setDate(defaultDeparture.getDate() + 30);
departureDate.value = defaultDeparture.toISOString().slice(0, 10);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  const params = new URLSearchParams(new FormData(form));

  for (const [key, value] of [...params.entries()]) {
    if (!value) params.delete(key);
  }

  button.disabled = true;
  statusBadge.textContent = '查詢中';
  errors.hidden = true;
  results.className = 'results empty';
  results.textContent = '正在向合法 API provider 查詢票價...';

  try {
    const response = await fetch(`/api/search?${params}`);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error ?? 'Search failed');
    renderPayload(payload);
  } catch (error) {
    statusBadge.textContent = '查詢失敗';
    results.className = 'results empty';
    results.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

function renderPayload(payload) {
  statusBadge.textContent = `${payload.offers.length} 筆結果`;

  if (payload.errors.length > 0) {
    errors.hidden = false;
    errors.innerHTML = payload.errors.map((message) => `<div>${escapeHtml(message)}</div>`).join('');
  } else {
    errors.hidden = true;
  }

  if (payload.offers.length === 0) {
    results.className = 'results empty';
    results.textContent = '沒有取得票價。請確認 API credentials、供應商額度或搜尋條件。';
    return;
  }

  results.className = 'results';
  results.innerHTML = payload.offers.map(renderOffer).join('');
}

function renderOffer(offer) {
  const airlines = [...new Set([...(offer.marketingAirlines ?? []), ...(offer.operatingAirlines ?? [])])].join(', ') || '未知航司';
  const stops = offer.stops === 0 ? '直飛' : `${offer.stops} 次轉機`;
  const duration = offer.durationMinutes ? `${Math.floor(offer.durationMinutes / 60)} 小時 ${offer.durationMinutes % 60} 分` : '時間未知';
  const price = offer.price?.amount ? `${offer.price.currency ?? ''} ${Number(offer.price.amount).toLocaleString()}` : '價格未知';

  return `
    <article class="offer">
      <div>
        <div class="route">
          <span>${escapeHtml(offer.origin ?? '-')}</span>
          <span>→</span>
          <span>${escapeHtml(offer.destination ?? '-')}</span>
        </div>
        <div class="meta">
          <span>${escapeHtml(airlines)}</span>
          <span>${escapeHtml(stops)}</span>
          <span>${escapeHtml(duration)}</span>
          <span>${escapeHtml(offer.cabin ?? '艙等未知')}</span>
        </div>
        <div class="meta">
          <span>出發 ${escapeHtml(formatDateTime(offer.departureAt))}</span>
          <span>抵達 ${escapeHtml(formatDateTime(offer.arrivalAt))}</span>
        </div>
      </div>
      <div class="price">
        ${escapeHtml(price)}
        <small>${escapeHtml(offer.provider)} · 需購票前重新報價</small>
      </div>
    </article>
  `;
}

function formatDateTime(value) {
  if (!value) return '未知';
  return value.replace('T', ' ');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[char]));
}
