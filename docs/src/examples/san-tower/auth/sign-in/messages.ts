import { defineMessages } from '@wargasipil/san-ui-kit';

// The sign-in page's own texts. Most texts on this page are the kit's own
// (auth.signIn, auth.email, auth.password, ...); the app adds only these.
export const messages = defineMessages(
  {
    'signin.hint': 'Try the password Demo1234; any other shows the wrong-password answer.',
    'signin.welcome': 'Signed in as {email}',
    'signin.registerSoon': 'Registering opens the register page',
    'signin.forgotSoon': 'This opens the forgot-password page',
  },
  {
    'signin.hint': 'Coba kata sandi Demo1234; selain itu menampilkan jawaban kata sandi salah.',
    'signin.welcome': 'Masuk sebagai {email}',
    'signin.registerSoon': 'Daftar membuka halaman pendaftaran',
    'signin.forgotSoon': 'Ini membuka halaman lupa kata sandi',
  },
);

export type SignInKey = keyof typeof messages.en;
