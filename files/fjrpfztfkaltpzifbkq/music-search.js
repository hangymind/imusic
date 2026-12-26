(function (root) {
    'use strict';
    const endpoint = 'https://api.vkeys.cn/v2/music/tencent';

    async function search(query, { signal, fetchImpl = fetch } = {}) {
        const word = String(query || '').trim();
        if (!word) return [];
        // Search mode returns metadata only. Never request choose/id/mid modes.
        const params = new URLSearchParams({ word, page: '1', num: '30' });
        const response = await fetchImpl(`${endpoint}?${params}`, { signal });
        if (!response.ok) throw new Error(`搜索服务暂不可用（HTTP ${response.status}）`);
        const payload = await response.json();
        if (Number(payload.code) !== 200) {
            throw new Error(payload.message || '搜索服务返回错误，请稍后重试');
        }
        if (!Array.isArray(payload.data)) throw new Error('搜索服务返回格式异常');
        return payload.data.filter(song => song && (song.mid || song.id)).map(song => {
            const params = new URLSearchParams({ type: String(Number(song.type) || 0) });
            params.set(song.mid ? 'songmid' : 'songid', String(song.mid || song.id));
            return {
                id: String(song.mid || song.id),
                name: song.song || '未知歌曲',
                artist: song.singer || '未知艺术家',
                album: song.album || '',
                pageUrl: `https://y.qq.com/n/ryqq/songDetail/${encodeURIComponent(String(song.mid || song.id))}?${params}`
            };
        });
    }

    const api = { search };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.ImusicSearch = api;
})(typeof window !== 'undefined' ? window : this);
