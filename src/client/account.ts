import { NICKNAME_PATTERN } from '../protocol.ts';
import { GOOGLE_CLIENT_ID } from './config.ts';
import { element } from './dom.ts';
import { clearReport, report } from './report.ts';
import { choose, identity, restore, signIn, signOut } from './session.ts';

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client';
const signin = element('signin', HTMLDivElement);
const form = element('nick', HTMLFormElement);
const input = element('nickInput', HTMLInputElement);
const who = element('who', HTMLSpanElement);
const signout = element('signout', HTMLButtonElement);

function render(): void {
  const { token, nickname } = identity();
  const signedIn = token !== null;
  signin.hidden = signedIn;
  form.hidden = !signedIn || nickname !== null;
  who.hidden = nickname === null;
  who.textContent = nickname ?? '';
  signout.hidden = !signedIn;
  clearReport();
}

function loadGoogle(): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GOOGLE_SCRIPT;
    script.onload = () => { resolve(); };
    script.onerror = () => { reject(new Error('Google sign-in could not be loaded')); };
    document.head.append(script);
  });
}

function settle(action: Promise<void>): void {
  action.then(render).catch(report);
}

export async function setupAccount(): Promise<void> {
  input.pattern = NICKNAME_PATTERN;
  form.addEventListener('submit', event => {
    event.preventDefault();
    settle(choose(input.value));
  });
  signout.addEventListener('click', () => {
    signOut();
    google.accounts.id.disableAutoSelect();
    render();
  });
  await restore();
  render();
  await loadGoogle();
  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: response => { settle(signIn(response.credential)); },
    auto_select: true,
  });
  google.accounts.id.renderButton(signin, { theme: 'outline', size: 'small', text: 'signin', shape: 'pill' });
}
