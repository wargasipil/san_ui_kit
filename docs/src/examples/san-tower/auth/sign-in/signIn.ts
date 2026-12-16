// signIn stands for the app's sign-in request. Wrong credentials are an
// answer (ok: false with the tries left), not a failure. A failed request
// (no answer from the server) throws instead, and SanForm shows the error
// toast with "Try again".

const DEMO_PASSWORD = 'Demo1234';
let triesLeft = 5;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type SignInResult = { ok: true } | { ok: false; triesLeft: number };

export async function signIn(_email: string, password: string): Promise<SignInResult> {
  await wait(900);
  if (password === DEMO_PASSWORD) return { ok: true };
  triesLeft = Math.max(1, triesLeft - 1);
  return { ok: false, triesLeft };
}
