const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { search } = require('../files/fjrpfztfkaltpzifbkq/music-search.js');

test('encodes keywords, maps v2 metadata, and returns official page links', async () => {
    const songs = await search(' 测试 & + ', { fetchImpl: async url => {
        const parsed = new URL(url);
        assert.equal(parsed.searchParams.get('word'), '测试 & +');
        assert.deepEqual([...parsed.searchParams.keys()], ['word', 'page', 'num']);
        return { ok: true, json: async () => ({ code: 200, data: [
            { id: 1, mid: 'testMid', song: '<test>', singer: 'artist', album: 'album' }, null
        ] }) };
    } });
    assert.equal(songs.length, 1);
    assert.equal(songs[0].name, '<test>');
    assert.equal(new URL(songs[0].pageUrl).hostname, 'y.qq.com');
    assert.equal('url' in songs[0], false);
});

test('handles blank keywords, empty results, HTTP and API errors, malformed data, cancellation', async () => {
    assert.deepEqual(await search(' ', { fetchImpl: () => assert.fail('unexpected request') }), []);
    assert.deepEqual(await search('test', { fetchImpl: async () => ({ ok: true, json: async () => ({ code: 200, data: [] }) }) }), []);
    await assert.rejects(search('test', { fetchImpl: async () => ({ ok: false, status: 503 }) }), /503/);
    await assert.rejects(search('test', { fetchImpl: async () => ({ ok: true, json: async () => ({ code: 500, message: 'service error' }) }) }), /service error/);
    await assert.rejects(search('test', { fetchImpl: async () => ({ ok: true, json: async () => ({ code: 200, data: {} }) }) }), /格式异常/);
    const controller = new AbortController();
    controller.abort();
    await assert.rejects(search('test', { signal: controller.signal, fetchImpl: async (url, { signal }) => { signal.throwIfAborted(); } }), { name: 'AbortError' });
});

test('new searches and closing the dialog prevent stale results from being displayed', async () => {
    const source = fs.readFileSync(require.resolve('../files/fjrpfztfkaltpzifbkq/aabbcc.js'), 'utf8');
    const handlers = {};
    const container = { style: {}, replaceChildren() {}, setAttribute() {} };
    const pending = [];
    const context = {
        AbortController, setTimeout, clearTimeout,
        searchModalInput: { addEventListener: (name, handler) => { handlers[name] = handler; } },
        document: { createElement: () => ({}), getElementById: () => container },
        createSearchResultsContainer: () => container,
        addDebugLog() {},
        window: { ImusicSearch: { search: (query, { signal }) => new Promise(resolve => pending.push({ resolve, signal })) } }
    };
    vm.createContext(context);
    vm.runInContext(source.slice(source.indexOf('        let activeSearch = null;'), source.indexOf("        searchModalClose.addEventListener")), context);
    vm.runInContext('displaySearchResults = value => { rendered = value; };', context);
    const enter = value => handlers.keydown.call({ value }, { key: 'Enter', preventDefault() {} });
    const first = enter('first');
    const second = enter('second');
    assert.equal(pending[0].signal.aborted, true);
    pending[1].resolve(['new']);
    await second;
    pending[0].resolve(['old']);
    await first;
    assert.deepEqual(context.rendered, ['new']);
    const third = enter('third');
    vm.runInContext('clearSearchResults()', context);
    pending[2].resolve(['closed']);
    await third;
    assert.deepEqual(context.rendered, ['new']);
    assert.equal(container.style.display, 'none');
});
