import { multipleTagOptions, singleTagOptions } from './tag-options.mjs';

const byId = id => document.getElementById(id);
const themeButton = byId('theme');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');

function renderTheme() {
    const theme = localStorage.getItem('portrait-review-theme');
    const dark = theme ? theme === 'dark' : systemTheme.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
}

themeButton.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    localStorage.setItem('portrait-review-theme', dark ? 'light' : 'dark');
    renderTheme();
});
systemTheme.addEventListener('change', renderTheme);
renderTheme();

const summary = byId('summary');
const filter = byId('filter');
const previous = byId('previous');
const next = byId('next');
const portrait = byId('portrait');
const imageError = byId('image-error');
const tags = byId('tags');
const singleFields = [...tags.querySelectorAll('select')];
const otherTags = byId('other-tags');
const feedback = byId('feedback');
const shortcuts = byId('shortcuts');
const ratingButtons = [...document.querySelectorAll('button[data-rating]')];
const ratingLabels = new Map(ratingButtons.map(button => [button.dataset.rating, button.querySelector('span').textContent]));
const shortcutButtons = new Map(ratingButtons.map(button => [button.querySelector('kbd').textContent, button]));

for (const field of singleFields) {
    field.append(new Option('未标注', ''));
    for (const option of singleTagOptions[field.name]) field.append(new Option(option, option));
}

const multipleFields = new Map();
for (const group of tags.querySelectorAll('[data-multiple]')) {
    const name = group.dataset.multiple;
    const container = group.querySelector('.tag-options');
    const choices = multipleTagOptions[name].map(option => {
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = option;
        label.append(checkbox, option);
        container.append(label);
        return checkbox;
    });
    multipleFields.set(name, choices);
}

let entries = [];
let visible = [];
let position = -1;
let activeFilter = 'pending';
let lastSavedInPending = null;
let saving = false;
let shortcutsEnabled = false;

shortcuts.addEventListener('click', () => {
    shortcutsEnabled = !shortcutsEnabled;
    shortcuts.setAttribute('aria-pressed', String(shortcutsEnabled));
    byId('shortcuts-state').textContent = shortcutsEnabled ? '开' : '关';
    for (const [key, button] of shortcutButtons) {
        button.querySelector('kbd').hidden = !shortcutsEnabled;
        if (shortcutsEnabled) button.setAttribute('aria-keyshortcuts', key);
        else button.removeAttribute('aria-keyshortcuts');
    }
});

window.addEventListener('keydown', event => {
    if (!shortcutsEnabled || event.defaultPrevented || event.isComposing || event.repeat ||
        event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest?.('input, textarea, select, [contenteditable]')) return;

    const button = shortcutButtons.get(event.key.toUpperCase());
    if (!button || button.disabled) return;
    event.preventDefault();
    button.click();
});

function readTags(original) {
    const edited = { ...original };
    for (const field of singleFields) edited[field.name] = field.value || null;
    for (const [name, choices] of multipleFields) {
        const selected = choices.filter(choice => choice.checked).map(choice => choice.value);
        const before = original[name];
        if (selected.length !== before.length || before.some(tag => !selected.includes(tag))) edited[name] = selected;
    }
    if (otherTags.value !== original.其他外貌.join('\n')) {
        edited.其他外貌 = otherTags.value.split('\n').map(tag => tag.trim()).filter(Boolean);
    }
    return edited;
}

function hasEdits() {
    const entry = visible[position];
    return entry && Object.entries(readTags(entry.tags)).some(([name, value]) => entry.tags[name] !== value);
}

function canLeave() {
    return !hasEdits() || confirm('当前标签还没保存，确定离开这张头像？');
}

window.addEventListener('beforeunload', event => {
    if (!saving && !hasEdits()) return;
    event.preventDefault();
    event.returnValue = true;
});

function previousPortrait() {
    if (activeFilter !== 'pending') return visible[position - 1];
    if (lastSavedInPending) return lastSavedInPending;
    const entry = visible[position];
    return entry ? entries[entries.indexOf(entry) - 1] : entries.at(-1);
}

function renderControls() {
    filter.disabled = saving;
    previous.disabled = saving || !previousPortrait();
    next.disabled = saving || position < 0 || position >= visible.length - 1;
    tags.disabled = saving;
    for (const button of ratingButtons) button.disabled = saving || position < 0;
}

function showPosition(index) {
    position = index;
    const entry = visible[position];
    byId('position').textContent = entry ? `${position + 1} / ${visible.length}` : '0 / 0';
    byId('empty').hidden = Boolean(entry);
    const filterLabel = ratingLabels.get(activeFilter);
    byId('empty').textContent = activeFilter === 'pending' ? '全部头像已评级。' :
        filterLabel ? `还没有${filterLabel}的头像。` : '没有可查看的头像。';
    byId('card').hidden = !entry;
    renderControls();
    if (!entry) return;

    imageError.hidden = true;
    portrait.hidden = false;
    portrait.src = entry.url;
    portrait.alt = entry.description || '角色头像';
    byId('image-path').textContent = entry.image;

    const ratingStatus = byId('rating-status');
    ratingStatus.textContent = ratingLabels.get(entry.rating) ?? '待评级';
    ratingStatus.dataset.status = entry.rating ?? 'pending';
    for (const field of singleFields) field.value = entry.tags[field.name] ?? '';
    for (const [name, choices] of multipleFields) {
        for (const choice of choices) choice.checked = entry.tags[name].includes(choice.value);
    }
    otherTags.value = entry.tags.其他外貌.join('\n');
}

portrait.addEventListener('error', () => {
    portrait.hidden = true;
    imageError.hidden = false;
});

function showFiltered(preferred) {
    const filterRating = activeFilter === 'pending' ? null : activeFilter;
    visible = entries.filter(entry => activeFilter === 'all' || entry.rating === filterRating);
    const selected = visible.indexOf(preferred);
    showPosition(selected >= 0 ? selected : visible.length ? 0 : -1);

    const counts = { high: 0, medium: 0, low: 0 };
    for (const { rating } of entries) {
        if (rating !== null) counts[rating]++;
    }
    const { high, medium, low } = counts;
    summary.textContent = `已评级 ${high + medium + low} / ${entries.length} 张 · 高 ${high} · 中 ${medium} · 低 ${low}`;
}

filter.addEventListener('change', () => {
    if (!canLeave()) {
        filter.value = activeFilter;
        return;
    }
    activeFilter = filter.value;
    lastSavedInPending = null;
    feedback.textContent = '';
    showFiltered();
});

previous.addEventListener('click', () => {
    const entry = previousPortrait();
    if (!entry || !canLeave()) return;
    lastSavedInPending = null;
    feedback.textContent = '';
    const index = visible.indexOf(entry);
    if (index >= 0) {
        showPosition(index);
        return;
    }
    activeFilter = 'all';
    filter.value = activeFilter;
    showFiltered(entry);
});

next.addEventListener('click', () => {
    if (!canLeave()) return;
    lastSavedInPending = null;
    feedback.textContent = '';
    showPosition(position + 1);
});

async function saveRating(rating) {
    const entry = visible[position];
    if (!entry || saving) return;
    const editedTags = readTags(entry.tags);

    saving = true;
    renderControls();
    feedback.textContent = '正在保存…';
    try {
        const response = await fetch('/api/review', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sha256: entry.sha256, tags: editedTags, rating }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        Object.assign(entry, result);
        if (activeFilter === 'pending') lastSavedInPending = entry;
        showFiltered(visible[position + 1] ?? entry);
        feedback.textContent = '已保存到 local/头像筛选结果.json。';
    } catch (error) {
        feedback.textContent = `保存失败。${error.message}`;
    } finally {
        saving = false;
        renderControls();
    }
}

for (const button of ratingButtons) {
    button.addEventListener('click', () => saveRating(button.dataset.rating));
}

try {
    const response = await fetch('/api/portraits');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    entries = await response.json();
    filter.value = activeFilter;
    showFiltered();
    byId('workspace').hidden = false;
} catch (error) {
    summary.textContent = `读取头像库失败。${error.message}`;
}
