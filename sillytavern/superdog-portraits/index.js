import { readPortraitRequests } from './char-info.mjs';
import { createPortraitMatcher } from './matcher.mjs';
import { applyPortraits, hasConfiguredImage } from './profiles.mjs';

const catalogUrl = new URL('https://127.0.0.1:8787/catalog.json');
let catalogRequest;

function loadMatcher() {
    catalogRequest ??= fetch(catalogUrl, { signal: AbortSignal.timeout(2500) })
        .then(async response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const entries = await response.json();
            const images = entries.filter(entry => /^\/portraits\/[a-f0-9]{64}\.[a-z]+$/.test(entry?.image));
            const match = createPortraitMatcher(images);
            return tags => {
                const image = match(tags);
                return image ? new URL(image.image, catalogUrl).href : null;
            };
        })
        .catch(error => {
            catalogRequest = undefined;
            console.debug('[SuperDog 头像库] 头像索引暂不可用', error);
            return null;
        });
    return catalogRequest;
}

async function handleReply(messageId) {
    const start = SillyTavern.getContext();
    const chatId = start.getCurrentChatId();
    const message = start.chat[messageId];
    if (!chatId || message?.is_user || message?.is_system || typeof message?.mes !== 'string' || !globalThis.YAML) return;

    const { mes, swipe_id: swipeId } = message;
    const requests = readPortraitRequests(mes, globalThis.YAML)
        .filter(({ name }) => !hasConfiguredImage(start.chatMetadata.variables, name));
    if (!requests.length) return;

    const matchImage = await loadMatcher();
    if (!matchImage) return;

    const current = SillyTavern.getContext();
    const currentMessage = current.chat[messageId];
    if (current.getCurrentChatId() !== chatId || currentMessage !== message || currentMessage.mes !== mes || currentMessage.swipe_id !== swipeId) return;

    const variables = current.chatMetadata.variables;
    const updated = applyPortraits(variables, requests, matchImage);
    if (updated === variables) return;

    current.chatMetadata.variables = updated;
    current.saveMetadataDebounced();
}

const { eventSource, eventTypes } = SillyTavern.getContext();
// SillyTavern awaits this event before dispatching CHARACTER_MESSAGE_RENDERED.
eventSource.makeFirst(eventTypes.MESSAGE_RECEIVED, handleReply);
void loadMatcher();
