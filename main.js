const form = document.getElementById('search-area');
const input = document.getElementById('input');
const results = document.getElementById('ul');
let latest = 0;

function showStatus(message) {
  const item = document.createElement('li');
  item.className = 'li';
  item.textContent = message;
  results.replaceChildren(item);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const search = input.value.trim();
  const id = ++latest;
  if (!search) {
    showStatus('Enter a search term.');
    return;
  }
  showStatus('Searching…');
  const url = new URL('https://en.wikipedia.org/w/api.php');
  url.search = new URLSearchParams({action: 'opensearch', search, limit: '10', format: 'json', origin: '*'});
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Search failed');
    const [, titles, descriptions, links] = await response.json();
    if (id !== latest) return;
    if (![titles, descriptions, links].every(Array.isArray)) throw new Error('Invalid search response');
    const items = titles.flatMap((title, i) => {
      let link;
      try { link = new URL(links[i]); } catch { return []; }
      if (link.origin !== 'https://en.wikipedia.org') return [];
      const item = document.createElement('li');
      item.className = 'li';
      const anchor = document.createElement('a');
      anchor.href = link.href;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = title;
      item.append(anchor);
      if (descriptions[i]) {
        const description = document.createElement('p');
        description.textContent = descriptions[i];
        item.append(description);
      }
      return [item];
    });
    if (items.length) results.replaceChildren(...items);
    else showStatus('No articles found.');
  } catch {
    if (id === latest) showStatus('Search unavailable. Try again.');
  }
});
