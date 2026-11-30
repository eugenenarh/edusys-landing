document.body.insertAdjacentHTML('beforeend', `
<dialog class="quote-dialog" id="quote-dialog" aria-labelledby="quote-title" aria-describedby="quote-description">
    <div class="quote-header">
      <h2 id="quote-title">Get a quote</h2>
      <button type="button" class="quote-close" id="quote-close">Close</button>
    </div>
    <p class="quote-description" id="quote-description">Share your school details and we’ll follow up by email.</p>
    <form class="quote-form" id="quote-form" method="post" action="https://formsubmit.co/ajax/6d047557b0bff687b36a55ed76fe6c99">
      <input type="hidden" name="_subject" value="New EDUSYS quote request">
      <input type="hidden" name="_template" value="table">
      <input type="hidden" name="_captcha" value="false">
      <input type="text" name="_honey" tabindex="-1" autocomplete="off" hidden>
      <div class="quote-fields">
        <label>School name<input name="School" autocomplete="organization" maxlength="160" required autofocus></label>
        <label>Your name<input name="name" autocomplete="name" maxlength="120" required></label>
        <label>Work email<input type="email" name="email" autocomplete="email" maxlength="254" required></label>
        <label><span>Number of students <span class="quote-optional">(optional)</span></span><input type="number" name="Students" min="1" step="1" inputmode="numeric"></label>
      </div>
      <label><span>What does your school need? <span class="quote-optional">(optional)</span></span><textarea name="message" rows="3" maxlength="1500"></textarea></label>
      <button type="submit" class="button">Send quote request</button>
    </form>
  </dialog>
  <div class="quote-notice" id="quote-notice">
    <p class="quote-status" id="quote-status" role="status"></p>
    <div class="quote-notice-actions" id="quote-notice-actions" hidden>
      <button type="button" class="text-button" id="quote-retry" hidden>Try again</button>
      <button type="button" class="quote-close" id="quote-dismiss">Dismiss</button>
    </div>
  </div>
`);

const quoteDialog = document.querySelector('#quote-dialog');
const quoteForm = document.querySelector('#quote-form');
const quoteNotice = document.querySelector('#quote-notice');
const quoteStatus = document.querySelector('#quote-status');
const quoteNoticeActions = document.querySelector('#quote-notice-actions');
const quoteRetry = document.querySelector('#quote-retry');
const quoteSubmit = quoteForm.querySelector('button[type="submit"]');

function hideQuoteNotice() {
  quoteNotice.removeAttribute('data-state');
  quoteStatus.textContent = '';
  quoteNoticeActions.hidden = true;
}

function showQuoteNotice(state, message) {
  quoteNotice.dataset.state = state;
  quoteNoticeActions.hidden = state === 'sending';
  quoteRetry.hidden = state !== 'error';
  quoteStatus.textContent = message;
}

function openQuote() {
  if (quoteSubmit.disabled) return;
  quoteDialog.showModal();
  hideQuoteNotice();
}

document.querySelectorAll('[data-quote-open]').forEach(button => {
  button.addEventListener('click', openQuote);
});
quoteRetry.addEventListener('click', openQuote);
document.querySelector('#quote-close').addEventListener('click', () => quoteDialog.close());
document.querySelector('#quote-dismiss').addEventListener('click', hideQuoteNotice);

quoteForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (quoteSubmit.disabled) return;

  const payload = new FormData(quoteForm);
  quoteSubmit.disabled = true;
  quoteDialog.close();
  showQuoteNotice('sending', 'Sending your quote request…');

  try {
    const response = await fetch(quoteForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: payload,
      signal: AbortSignal.timeout(20000),
    });
    const result = await response.json();
    if (!response.ok || String(result.success) !== 'true') {
      throw new Error('Quote request failed');
    }
    quoteForm.reset();
    showQuoteNotice('sent', 'Thanks. Your quote request was sent.');
  } catch {
    showQuoteNotice('error', 'We couldn’t send your request. Your details are still here.');
  } finally {
    quoteSubmit.disabled = false;
  }
});

