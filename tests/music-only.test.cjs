const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isBlocked, isCategory, isShelf } = require('../music-only.js');

test('spoken audio URIs are filtered', () => {
  for (const uri of [
    'spotify:show:abc', 'spotify:episode:abc', 'spotify:audiobook:abc',
    'spotify:chapter:abc', '/collection/your-episodes', '/show/abc',
    'https://open.spotify.com/episode/abc', 'spotify%3Aepisode%3Aabc',
  ]) assert.equal(isBlocked(uri), true, uri);
});

test('music URIs are preserved', () => {
  for (const uri of [
    'spotify:track:abc', 'spotify:album:abc', 'spotify:artist:abc',
    'spotify:playlist:abc', '/collection/tracks', '/search/music',
  ]) assert.equal(isBlocked(uri), false, uri);
});

test('navigation categories are recognized', () => {
  for (const name of ['Podcasts', 'Your Episodes', 'Audiobooks', 'פרקים', 'ספרי שמע']) {
    assert.equal(isCategory(name), true, name);
  }
  for (const name of ['Music', 'Artists', 'Albums', 'Playlists']) {
    assert.equal(isCategory(name), false, name);
  }
});

test('spoken audio recommendations are recognized', () => {
  for (const name of ['Episodes you might like', 'New podcast episodes', 'Audiobooks for you']) {
    assert.equal(isShelf(name), true, name);
  }
  for (const name of ['Made for you', 'Recently played', 'Your favorite artists']) {
    assert.equal(isShelf(name), false, name);
  }
});
