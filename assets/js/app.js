
(async function(){
  const res = await fetch('assets/js/data.json');
  const items = await res.json();

  const grid = document.getElementById('grid');
  const modal = document.getElementById('modal');
  const modalContent = document.getElementById('modalContent');
  const yearEl = document.getElementById('year');
  const statCount = document.getElementById('statCount');
  yearEl.textContent = new Date().getFullYear();
  statCount.textContent = items.length;

  let activeFilter = 'All';

  function cardTemplate(item){
    const palette = (item.palette || []).slice(0,6).map(c => `<span class="swatch" style="background:${c}" title="${c}"></span>`).join('');
    return `
      <article class="card" data-category="${item.category}" data-id="${item.id}" tabindex="0" aria-label="Open ${escapeHtml(item.title)}">
        <div class="thumb"><img src="${item.img}" alt="${escapeHtml(item.title)}" loading="lazy" /></div>
        <div class="card__body">
          <div class="kicker">${escapeHtml(item.category)} • ${escapeHtml(item.format)}</div>
          <div class="card__title">${escapeHtml(item.title)}</div>
          <div class="card__meta">${escapeHtml(item.summary)}</div>
          <div class="palette" aria-hidden="true">${palette}</div>
        </div>
      </article>
    `;
  }

  function render(){
    const filtered = activeFilter === 'All'
      ? items
      : items.filter(i => i.category === activeFilter);

    grid.innerHTML = filtered.map(cardTemplate).join('');
    grid.querySelectorAll('.card').forEach(card => {
      card.addEventListener('click', () => openDetail(card.dataset.id));
      card.addEventListener('keydown', (e) => {
        if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(card.dataset.id); }
      });
    });
  }

  function openDetail(id){
    const item = items.find(i => i.id === id);
    if(!item) return;

    const palette = (item.palette || []).slice(0,6).map(c => `
      <span class="swatchBig"><i style="background:${c}"></i>${c}</span>
    `).join('');

    const tags = (item.tags || []).map(t => `<span class="badge">${escapeHtml(t)}</span>`).join('');

    modalContent.innerHTML = `
      <div class="detail">
        <div class="detail__img"><img src="${item.img}" alt="${escapeHtml(item.title)}" /></div>
        <div>
          <h2 class="detail__h">${escapeHtml(item.title)}</h2>
          <p class="detail__sub">${escapeHtml(item.summary)}</p>
          <div class="badges">
            <span class="badge">${escapeHtml(item.category)}</span>
            <span class="badge">${escapeHtml(item.format)}</span>
          </div>
          <div class="block">
            <h3>Brand system breakdown</h3>
            <div class="paletteBig" style="margin-bottom:10px">${palette}</div>
            <ul>
              <li><strong>Typography:</strong>
                <ul>${(item.typography||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul>
              </li>
              <li><strong>Layout decisions:</strong>
                <ul>${(item.layout||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul>
              </li>
              <li><strong>Tools used:</strong> ${(item.tools||[]).map(escapeHtml).join(' • ')}</li>
            </ul>
          </div>

          <div class="block">
            <h3>Tags</h3>
            <div class="badges">${tags}</div>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
  }

  function closeModal(){
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden','true');
    modalContent.innerHTML = '';
    document.body.style.overflow='';
  }

  modal.addEventListener('click', (e) => {
    const close = e.target && e.target.dataset && e.target.dataset.close === 'true';
    if(close) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  document.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeFilter = btn.dataset.filter;
      render();
    });
  });

  function escapeHtml(s){
    return String(s)
      .replaceAll('&','&amp;')
      .replaceAll('<','&lt;')
      .replaceAll('>','&gt;')
      .replaceAll('"','&quot;')
      .replaceAll("'","&#039;");
  }

  render();
})();
