/* Bank transfer page: copy an IBAN with one tap.
   Without JS the IBAN is still on the page and selectable. */
(() => {
'use strict';

const status = document.getElementById('copyStatus');
const timers = new WeakMap();

/* navigator.clipboard is missing on plain http and in some in-app browsers. */
const legacyCopy = text => {
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
  document.body.append(field);
  field.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* reported as a failure below */ }
  field.remove();
  return ok;
};

const copy = async text => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopy(text);
  }
};

document.querySelectorAll('.bank-copy').forEach(btn => {
  const bank = btn.closest('.bank');
  const name = bank.querySelector('h2').textContent;

  btn.addEventListener('click', async () => {
    const ok = await copy(btn.dataset.iban);
    btn.focus({ preventScroll: true });

    if (ok) {
      btn.textContent = 'Copied';
      status.textContent = `${name} IBAN copied`;
    } else {
      /* Leave the number selected so it can be copied by hand. */
      getSelection().selectAllChildren(bank.querySelector('.bank-iban'));
      btn.textContent = 'Copy manually';
      status.textContent = `Could not copy. The ${name} IBAN is selected, copy it manually.`;
    }

    clearTimeout(timers.get(btn));
    timers.set(btn, setTimeout(() => {
      btn.textContent = 'Copy IBAN';
      status.textContent = '';
    }, 2500));
  });
});
})();
