import { chakra, Link } from '@chakra-ui/react';

// ManufacturerLink is a manufacturer's name in the Manufacturers tab: a link
// to that manufacturer's page (in an app, its route /manufacturers/<code>),
// with the code under it.
export function ManufacturerLink({ href, code, name }: { href: string; code: string; name: string }) {
  return (
    <chakra.span display="flex" flexDirection="column" minW="0">
      <Link
        href={href}
        color="brand.fg"
        fontWeight="medium"
        truncate
        onClick={(e) => e.stopPropagation()}
        data-testid="manufacturer-link"
      >
        {name}
      </Link>
      <chakra.span textStyle="xs" color="ink.muted" fontFamily="mono">
        {code}
      </chakra.span>
    </chakra.span>
  );
}
