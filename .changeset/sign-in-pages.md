---
'@wargasipil/san-ui-kit': minor
---

Add the sign-in pages: `AuthLayout` and the parts for login, register, forgot password and Google sign-in.

- `AuthLayout` (layout): the frame of the sign-in pages without the app shell: a centred card of about 400 px on
  desktop and tablet, the same content full width on phones with the footer at the bottom; the language and theme
  switches at the top right, an optional back arrow at the top left; `logo`, `title`, `subtitle`, `icon` (a centred
  heading), `progress` (a StepBar) and `footer`. New recipe `sanAuthLayout`.
- `FormAlert`: a message at the top of a form in the status palettes (error, warning, success, info). An error is
  announced and moves the focus to the first invalid field, else to itself, once the form unlocks. `FormErrorFocus`,
  `focusFirstError` and `useErrorFocus` do the same for field errors. New recipe `sanFormAlert`.
- `PasswordInput`: show/hide with an eye button whose label says what it does, an optional four-segment strength bar
  and a live rule checklist (`passwordStrength`, `defaultPasswordRules`, `checkPasswordRules`,
  `passesPasswordRules`). New recipe `sanPasswordInput`.
- `CodeInput`: Chakra's PinInput set up for one-time codes (one box per digit, paste fills all, digits only,
  `inputmode` numeric, `autocomplete` one-time-code), with `value` as a string and `onComplete`; helpers
  `codeDigits`, `digitBoxes`, `codeValue`, `isCodeComplete`, `maskEmail`. New recipe `sanCodeInput`.
- `ResendCode` (the resend countdown, then a busy "Resend code"), `StepBar` (a step progress bar) and `TermsCheckbox`
  (the terms box with its links; `fillParts`). New recipes `sanResendCode`, `sanStepBar`, `sanTermsCheckbox`.
- `GoogleSignIn` (pattern): an "or" divider and Google's own button through Google Identity Services, in the kit's
  language and colour mode; nothing renders and no script loads without a client ID; it hides itself when the script
  is blocked (`onUnavailable`); `onCredential(idToken)` with a busy spinner and an error alert; optional One Tap; the
  app's other ways in as children. `loadGoogleIdentity`, `googleButtonWidth`, `GOOGLE_SCRIPT_URL`. New recipe
  `sanGoogleSignIn`.
- `GoogleNewcomer` (pattern): "Complete your account" for a new Google account (the verified email locked, the name
  editable, app fields, terms, no password). New recipe `sanGoogleNewcomer`.
- New icons in the map: `signIn`, `email`, `password`, `showPassword`, `hidePassword`.
- New kit texts in English and Indonesian: `auth.*`, `password.*`, `otp.*`, `step.label`, `resend.*`, `terms.*`,
  `google.*`.
- Docs: a page per part, and the login, register, forgot password and "Complete your account" pages as live examples
  on the AuthLayout page; stories for each part in light and dark.
