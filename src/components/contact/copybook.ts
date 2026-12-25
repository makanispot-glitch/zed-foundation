import { pick } from '~/scripts/motion';

/** The form of Google arrives only when somebody asks for it. */
const root = pick('[data-copybook]');
const place = root && pick('[data-place]', root);
const offer = root && pick('[data-offer]', root);
const wait = root && pick('[data-wait]', root);
const button = root && pick<HTMLButtonElement>('[data-load]', root);

if (place && offer && wait && button) {
  button.addEventListener(
    'click',
    () => {
      const frame = document.createElement('iframe');
      frame.title = button.dataset['title'] ?? '';
      frame.src = button.dataset['src'] ?? '';
      frame.referrerPolicy = 'no-referrer';
      frame.addEventListener(
        'load',
        () => {
          place.classList.add('ready');
          wait.textContent = '';
        },
        { once: true },
      );
      // The button goes away, so the keyboard moves to the place where the form will be; the next Tab enters it.
      place.tabIndex = -1;
      place.setAttribute('role', 'group');
      place.setAttribute('aria-label', frame.title);
      place.classList.add('asked');
      wait.textContent = wait.dataset['text'] ?? '';
      offer.remove();
      place.append(frame);
      place.focus({ preventScroll: true });
      place.scrollIntoView({ block: 'nearest' });
    },
    { once: true },
  );
}
