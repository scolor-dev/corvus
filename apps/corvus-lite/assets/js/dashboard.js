// ========================
// CORVUS - Dashboard
// ========================

// ========== State ==========
let webhooks = [];
let currentWebhookId = null;
let messages = {}; // { webhookId: [{id, discordId, content, date}] }

// ========== Init ==========
window.addEventListener('DOMContentLoaded', () => {
  webhooks = JSON.parse(localStorage.getItem('corvus_webhooks') || '[]');
  messages = JSON.parse(localStorage.getItem('corvus_messages') || '{}');

  if (webhooks.length === 0) {
    window.location.href = '../index.html';
    return;
  }

  currentWebhookId = webhooks[0].id;
  renderWebhookSelect();
  renderMessages();
});

// ========== Webhook Select ==========
function renderWebhookSelect() {
  const sel = document.getElementById('webhook-select');
  sel.innerHTML = webhooks.map(w =>
    `<option value="${w.id}">${w.name}</option>`
  ).join('');
  sel.value = currentWebhookId;
}

function switchWebhook() {
  currentWebhookId = Number(document.getElementById('webhook-select').value);
  renderMessages();
}

function getCurrentWebhook() {
  return webhooks.find(w => w.id === currentWebhookId);
}

// ========== Messages ==========
function getMessages() {
  return messages[currentWebhookId] || [];
}

function saveMessages(msgs) {
  messages[currentWebhookId] = msgs;
  localStorage.setItem('corvus_messages', JSON.stringify(messages));
}

function renderMessages() {
  const list = document.getElementById('message-list');
  const msgs = getMessages();
  document.getElementById('msg-count').textContent = msgs.length;

  if (msgs.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">CORVUS</div>
        <div>まだメッセージがありません</div>
      </div>`;
    return;
  }

  list.innerHTML = msgs.slice().reverse().map((msg) => `
    <div class="message-item" id="item-${msg.id}">
      <div class="message-meta">
        <span class="message-id">#${msg.id}</span>
        <span class="message-date">${msg.date}</span>
      </div>
      <div class="message-content" id="content-${msg.id}">${escapeHtml(msg.content)}</div>
      <textarea class="edit-textarea" id="edit-${msg.id}">${msg.content}</textarea>
      <div class="message-actions">
        <button class="action-btn" id="edit-btn-${msg.id}" onclick="startEdit(${msg.id})">編集</button>
        <button class="action-btn primary" id="save-btn-${msg.id}" onclick="saveEdit(${msg.id})" style="display:none">保存</button>
        <button class="action-btn" id="cancel-btn-${msg.id}" onclick="cancelEdit(${msg.id})" style="display:none">キャンセル</button>
        <button class="action-btn danger" onclick="deleteMessage(${msg.id})">削除</button>
      </div>
    </div>
  `).join('');
}

// ========== Send ==========
async function sendMessage() {
  const input = document.getElementById('compose-input');
  const content = input.value.trim();
  if (!content) return;

  const webhook = getCurrentWebhook();
  const btn = document.getElementById('send-btn');
  btn.disabled = true;
  btn.textContent = 'SENDING...';

  try {
    const res = await fetch(`${webhook.url}?wait=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });

    if (!res.ok) throw new Error('送信失敗');

    const data = await res.json();
    const msgs = getMessages();
    msgs.push({
      id: msgs.length + 1,
      discordId: data.id,
      content,
      date: new Date().toLocaleString('ja-JP')
    });
    saveMessages(msgs);

    input.value = '';
    updateCharCount();
    renderMessages();
    showToast('✓ 送信しました');
  } catch (e) {
    showToast('✗ 送信に失敗しました', true);
  } finally {
    btn.disabled = false;
    btn.textContent = 'SEND';
  }
}

// ========== Edit ==========
function startEdit(id) {
  document.getElementById(`item-${id}`).classList.add('editing');
  document.getElementById(`content-${id}`).classList.add('is-editing');
  document.getElementById(`edit-${id}`).classList.add('is-editing');
  document.getElementById(`edit-btn-${id}`).style.display = 'none';
  document.getElementById(`save-btn-${id}`).style.display = 'inline-block';
  document.getElementById(`cancel-btn-${id}`).style.display = 'inline-block';
}

function cancelEdit(id) {
  document.getElementById(`item-${id}`).classList.remove('editing');
  document.getElementById(`content-${id}`).classList.remove('is-editing');
  document.getElementById(`edit-${id}`).classList.remove('is-editing');
  document.getElementById(`edit-btn-${id}`).style.display = 'inline-block';
  document.getElementById(`save-btn-${id}`).style.display = 'none';
  document.getElementById(`cancel-btn-${id}`).style.display = 'none';
}

async function saveEdit(id) {
  const newContent = document.getElementById(`edit-${id}`).value.trim();
  if (!newContent) return;

  const webhook = getCurrentWebhook();
  const msgs = getMessages();
  const msg = msgs.find(m => m.id === id);
  if (!msg) return;

  try {
    const res = await fetch(`${webhook.url}/messages/${msg.discordId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newContent })
    });

    if (!res.ok) throw new Error('編集失敗');

    msg.content = newContent;
    saveMessages(msgs);
    renderMessages();
    showToast('✓ 編集しました');
  } catch (e) {
    showToast('✗ 編集に失敗しました', true);
    cancelEdit(id);
  }
}

// ========== Delete ==========
async function deleteMessage(id) {
  if (!confirm('このメッセージを削除しますか？')) return;

  const webhook = getCurrentWebhook();
  const msgs = getMessages();
  const msg = msgs.find(m => m.id === id);
  if (!msg) return;

  try {
    const res = await fetch(`${webhook.url}/messages/${msg.discordId}`, {
      method: 'DELETE'
    });

    if (res.status !== 204) throw new Error('削除失敗');

    saveMessages(msgs.filter(m => m.id !== id));
    renderMessages();
    showToast('✓ 削除しました');
  } catch (e) {
    showToast('✗ 削除に失敗しました', true);
  }
}

// ========== Webhook追加 ==========
function openModal() {
  document.getElementById('modal').classList.add('show');
}

function closeModal() {
  document.getElementById('modal').classList.remove('show');
  document.getElementById('modal-name').value = '';
  document.getElementById('modal-url').value = '';
}

function addWebhook() {
  const name = document.getElementById('modal-name').value.trim();
  const url  = document.getElementById('modal-url').value.trim();

  if (!url.startsWith('https://discord.com/api/webhooks/')) {
    showToast('✗ Webhook URLが正しくありません', true);
    return;
  }

  webhooks.push({ id: Date.now(), name: name || 'チャンネル', url });
  localStorage.setItem('corvus_webhooks', JSON.stringify(webhooks));
  currentWebhookId = webhooks[webhooks.length - 1].id;
  renderWebhookSelect();
  renderMessages();
  closeModal();
  showToast('✓ Webhookを追加しました');
}

// ========== Logout ==========
function logout() {
  if (!confirm('ログアウトしますか？\n（保存されたWebhook情報が削除されます）')) return;
  localStorage.removeItem('corvus_webhooks');
  localStorage.removeItem('corvus_messages');
  window.location.href = '../index.html';
}

// ========== Utils ==========
function updateCharCount() {
  const len = document.getElementById('compose-input').value.length;
  const el = document.getElementById('char-count');
  el.textContent = `${len} / 2000`;
  el.classList.toggle('warn', len > 1800);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let toastTimer;
function showToast(msg, isError = false) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}
