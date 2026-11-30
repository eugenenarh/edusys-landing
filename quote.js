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
    <p class="quote-status" id="quote-status" role="status"></p>
  </dialog>
`);

const quoteDialog = document.querySelector('#quote-dialog');
const quoteForm = document.querySelector('#quote-form');
const quoteStatus = document.querySelector('#quote-status');
const quoteSubmit = quoteForm.querySelector('button[type="submit"]');

document.querySelectorAll('[data-quote-open]').forEach(button => {
  button.addEventListener('click', () => quoteDialog.showModal());
});
document.querySelector('#quote-close').addEventListener('click', () => quoteDialog.close());
quoteDialog.addEventListener('close', () => {
  if (!quoteSubmit.disabled) {
    quoteStatus.textContent = '';
  }
});

quoteForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (quoteSubmit.disabled) return;

  quoteSubmit.disabled = true;
  quoteStatus.removeAttribute('data-error');
  quoteStatus.textContent = 'Sending your request…';

  try {
    const response = await fetch(quoteForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(quoteForm),
      signal: AbortSignal.timeout(20000),
    });
    const result = await response.json();
    if (!response.ok || String(result.success) !== 'true') {
      throw new Error('Quote request failed');
    }
    quoteForm.reset();
    quoteStatus.textContent = 'Thanks. Your quote request was sent.';
  } catch {
    quoteStatus.setAttribute('data-error', '');
    quoteStatus.textContent = 'We couldn’t send your request. Your details are still here, so you can try again.';
  } finally {
    quoteSubmit.disabled = false;
  }
});

