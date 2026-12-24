'use strict';

const cards = window.cardArtCatalog || [];
const kinds = { unit: '使い魔', spell: 'スペル', building: 'タワー' };
const storagePrefix = 'oujou-kessen-art-comment-v1:';
const comments = new Map();

const byId = id => document.getElementById(id);
const grid = byId('grid');
const search = byId('search');
const kind = byId('kind');
const filter = byId('comment-filter');
const count = byId('count');
const copy = byId('copy');
const notice = byId('notice');
const empty = byId('empty');
const detail = byId('detail');
const comment = byId('comment');
const saveState = byId('save-state');
const prev = byId('prev');
const next = byId('next');
const exportDialog = byId('export-dialog');
const exportText = byId('export-text');

let visibleCards = [];
let detailCards = [];
let detailIndex = 0;
let storageAvailable = true;

function showNotice(message) {
  notice.hidden = !message;
  notice.textContent = message;
}

function storageWarning() {
  storageAvailable = false;
  showNotice('このブラウザには保存できません。ページを閉じる前にコメントをコピーしてください。');
}

try {
  for (const card of cards) {
    const value = localStorage.getItem(storagePrefix + card.id);
    if (value) comments.set(card.id, value);
  }
} catch {
  storageWarning();
}

function artPath(card) {
  return './cards/' + card.id + '.webp';
}

function metadata(card) {
  return [card.rarity, kinds[card.type], card.lord && 'ロード専用'].filter(Boolean).join(' · ');
}

function searchKey(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, kana => (
    String.fromCharCode(kana.charCodeAt(0) - 0x60)
  ));
}

function noteFor(card) {
  return (comments.get(card.id) || '').trim();
}

function updateCount() {
  const written = cards.filter(card => noteFor(card)).length;
  count.textContent = '表示 ' + visibleCards.length + ' / ' + cards.length + '枚 · コメント ' + written + '件';
  copy.disabled = written === 0;
}

function cardText(className, text) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}

function makeCard(card, index) {
  const button = document.createElement('button');
  const note = noteFor(card);
  button.type = 'button';
  button.className = 'review-card';
  button.dataset.cardId = card.id;
  button.dataset.commented = String(!!note);

  const image = document.createElement('img');
  image.className = 'card-image';
  image.width = image.height = 256;
  image.loading = index < 4 ? 'eager' : 'lazy';
  image.decoding = 'async';
  image.alt = '';
  image.src = artPath(card);

  const body = cardText('card-body', '');
  body.append(cardText('card-name', card.name), cardText('card-label', metadata(card)));
  if (note) body.append(cardText('card-note', note));
  button.append(image, body);
  button.addEventListener('click', () => {
    detailCards = visibleCards.slice();
    openCard(index);
    detail.showModal();
  });
  return button;
}

function render() {
  const query = searchKey(search.value.trim());
  visibleCards = cards.filter(card => {
    const matchesSearch = [card.name, card.id, card.effect].some(value => searchKey(value).includes(query));
    const kindValue = kind.value;
    const matchesKind = !kindValue || (kindValue === 'lord' ? card.lord : card.type === kindValue);
    const hasComment = !!noteFor(card);
    const matchesComment = !filter.value || (filter.value === 'written' ? hasComment : !hasComment);
    return matchesSearch && matchesKind && matchesComment;
  });

  grid.replaceChildren(...visibleCards.map(makeCard));
  empty.hidden = visibleCards.length !== 0;
  if (!cards.length) empty.textContent = 'カード一覧を読み込めませんでした。ページを再読み込みしてください。';
  updateCount();
}

function openCard(index) {
  detailIndex = index;
  const card = detailCards[index];
  byId('detail-name').textContent = card.name;
  byId('detail-image').src = artPath(card);
  byId('detail-image').alt = card.name + 'のイラスト';
  byId('detail-meta').textContent = metadata(card);
  byId('detail-effect').textContent = card.effect;
  comment.value = comments.get(card.id) || '';
  saveState.textContent = '';
  byId('position').textContent = (index + 1) + ' / ' + detailCards.length;
  prev.disabled = index === 0;
  next.disabled = index === detailCards.length - 1;
  detail.scrollTop = 0;
}

comment.addEventListener('input', () => {
  const card = detailCards[detailIndex];
  const value = comment.value;
  if (value.trim()) comments.set(card.id, value);
  else comments.delete(card.id);

  try {
    const key = storagePrefix + card.id;
    if (value.trim()) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
    saveState.textContent = value.trim() ? 'このブラウザに保存済み' : 'コメントを削除しました';
  } catch {
    storageWarning();
    saveState.textContent = '未保存。ページを閉じる前にコメントをコピーしてください。';
  }
  updateCount();
});

prev.addEventListener('click', () => openCard(detailIndex - 1));
next.addEventListener('click', () => openCard(detailIndex + 1));
detail.addEventListener('close', () => {
  const id = detailCards[detailIndex].id;
  render();
  const target = grid.querySelector('[data-card-id="' + id + '"]');
  (target || filter).focus();
});

copy.addEventListener('click', async () => {
  const written = cards.filter(card => noteFor(card));
  if (!written.length) return;
  const message = '王城決戦 カードイラストへのコメント\n\n'
    + written.map(card => '【' + card.name + '】\n' + noteFor(card)).join('\n\n');
  try {
    await navigator.clipboard.writeText(message);
    showNotice(written.length + '件をコピーしました。チャットに貼り付けて送れます。'
      + (storageAvailable ? '' : ' このブラウザへの保存は利用できません。'));
  } catch {
    exportText.value = message;
    exportDialog.showModal();
  }
});
byId('select-text').addEventListener('click', () => {
  exportText.focus();
  exportText.select();
  exportText.setSelectionRange(0, exportText.value.length);
});

search.addEventListener('input', render);
kind.addEventListener('change', render);
filter.addEventListener('change', render);
render();
