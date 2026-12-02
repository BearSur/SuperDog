import { readPortraitRequests } from './char-info.mjs';
import { applyPortraits, hasConfiguredImage } from './profiles.mjs';

const serviceOrigin = new URL('https://127.0.0.1:8787');
const matchEndpoint = new URL('/match', serviceOrigin);
const validImagePath = /^\/(?:portraits|monsters|special)\/[a-f0-9]{64}\.[a-z]+$/;

async function requestMatches(requests) {
    try {
        const response = await fetch(matchEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requests }),
            signal: AbortSignal.timeout(3500),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        const urlByName = new Map();
        for (const item of Array.isArray(payload?.results) ? payload.results : []) {
            if (typeof item?.name !== 'string' || typeof item?.url !== 'string') continue;
            if (!validImagePath.test(item.url)) continue;
            urlByName.set(item.name, new URL(item.url, serviceOrigin).href);
        }
        return urlByName;
    } catch (error) {
        console.debug('[SuperDog 自动配图] 本地配图服务暂不可用', error);
        return null;
    }
}

async function handleReply(messageId) {
    const start = SillyTavern.getContext();
    const chatId = start.getCurrentChatId();
    const message = start.chat[messageId];
    if (!chatId || message?.is_user || message?.is_system || typeof message?.mes !== 'string' || !globalThis.YAML) return;

    const { mes, swipe_id: swipeId } = message;
    const seen = new Set();
    const requests = readPortraitRequests(mes, globalThis.YAML).filter(({ name }) => {
        if (seen.has(name) || hasConfiguredImage(start.chatMetadata.variables, name)) return false;
        seen.add(name);
        return true;
    });
    if (!requests.length) return;

    const urlByName = await requestMatches(requests);
    if (!urlByName?.size) return;

    const current = SillyTavern.getContext();
    const currentMessage = current.chat[messageId];
    if (current.getCurrentChatId() !== chatId || currentMessage !== message || currentMessage.mes !== mes || currentMessage.swipe_id !== swipeId) return;

    const variables = current.chatMetadata.variables;
    const updated = applyPortraits(variables, requests, (_tags, name) => urlByName.get(name) ?? null);
    if (updated === variables) return;

    current.chatMetadata.variables = updated;
    current.saveMetadataDebounced();
}

const { eventSource, eventTypes } = SillyTavern.getContext();
// SillyTavern awaits this event before dispatching CHARACTER_MESSAGE_RENDERED.
eventSource.makeFirst(eventTypes.MESSAGE_RECEIVED, handleReply);
