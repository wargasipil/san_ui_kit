// AppIcon stands for the app's own icon: a dark rounded square with a white
// line drawing (guidelines section 4). Each app draws its own; the kit ships
// none.
export function AppIcon() {
  return (
    <svg viewBox="0 0 128 128" width="28" height="28" aria-hidden="true">
      <rect width="128" height="128" rx="28" fill="#27272a" />
      <path d="M36 70l20 20 36-48" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" />
    </svg>
  );
}
