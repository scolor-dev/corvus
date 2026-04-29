// ========================
// CORVUS - Index (Login)
// ========================

// 既存のWebhookがあればそのまま管理画面へ
window.addEventListener('DOMContentLoaded', () => {
  const hooks = JSON.parse(localStorage.getItem('corvus_webhooks') || '[]');
  if (hooks.length > 0) {
    window.location.href = './dashboard/index.html';
  }
});

function toggleVisibility() {
  const input = document.getElementById('webhook-url');
  const btn = document.querySelector('.toggle-btn');
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '隠す';
  } else {
    input.type = 'password';
    btn.textContent = '表示';
  }
}

function connect() {
  const name = document.getElementById('webhook-name').value.trim();
  const url  = document.getElementById('webhook-url').value.trim();
  const err  = document.getElementById('error-msg');

  if (!url.startsWith('https://discord.com/api/webhooks/')) {
    err.classList.add('show');
    return;
  }
  err.classList.remove('show');

  const hooks = JSON.parse(localStorage.getItem('corvus_webhooks') || '[]');
  hooks.push({ id: Date.now(), name: name || 'チャンネル', url });
  localStorage.setItem('corvus_webhooks', JSON.stringify(hooks));

  window.location.href = './dashboard/index.html';
}
