const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../main.js'), 'utf8');

function app() {
  const requests = [];
  const el = () => ({
    children: [], append(node) { this.children.push(node); },
    replaceChildren(...nodes) { this.children = nodes; }
  });
  const form = { addEventListener(event, submit) { assert.equal(event, 'submit'); this.submit = submit; } };
  const input = { value: '' };
  const list = el();
  vm.runInNewContext(source, {
    document: { getElementById: id => ({'search-area': form, input, ul: list})[id], createElement: el },
    fetch: url => new Promise(resolve => requests.push({url, resolve})),
    URL, URLSearchParams
  });
  return { list, requests, submit(query) { input.value = query; return form.submit({preventDefault(){}}); } };
}
const result = title => ({
  ok: true, json: async () => ['', [title], ['Description'], ['https://en.wikipedia.org/wiki/Ada']]
});

test('trimmed special-character query renders its article', async () => {
  const {submit, list, requests} = app();
  const pending = submit('  Ada & friends  ');
  assert.equal(requests[0].url.searchParams.get('search'), 'Ada & friends');
  requests[0].resolve(result('Ada'));
  await pending;
  assert.equal(list.children[0].children[0].textContent, 'Ada');
});

test('blank, no results and service failure show distinct states', async () => {
  const {submit, list, requests} = app();
  await submit('   ');
  assert.equal(list.children[0].textContent, 'Enter a search term.');
  assert.equal(requests.length, 0);
  let pending = submit('unfindable');
  requests[0].resolve({ok: true, json: async () => ['', [], [], []]});
  await pending;
  assert.equal(list.children[0].textContent, 'No articles found.');
  pending = submit('retry');
  requests[1].resolve({ok: false});
  await pending;
  assert.equal(list.children[0].textContent, 'Search unavailable. Try again.');
});

test('late response cannot overwrite a newer successful search', async () => {
  const {submit, list, requests} = app();
  const first = submit('older');
  const second = submit('newer');
  requests[1].resolve(result('Newer'));
  await second;
  requests[0].resolve(result('Older'));
  await first;
  assert.equal(list.children[0].children[0].textContent, 'Newer');
});
