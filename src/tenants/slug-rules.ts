/** Endereço da loja: `<slug>.kivoni.com.br`. */
export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

/** Endereços que são da plataforma e nenhuma loja pode assumir. */
export const RESERVED_SLUGS = new Set([
  'www', 'api', 'app', 'admin', 'kivoni', 'demo', 'mail', 'smtp', 'ftp', 'cdn',
  'static', 'status', 'suporte', 'blog', 'loja', 'catalogo', 'localhost',
]);

/** Cada endereço antigo fica preso à loja; o teto evita acumular nomes. */
export const MAX_PREVIOUS_SLUGS = 5;
