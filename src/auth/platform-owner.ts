/**
 * Dono da plataforma: o único login que administra todas as lojas. Identificado pelo ID do
 * usuário, nunca pelo e-mail: o mesmo e-mail pode existir em várias lojas, e qualquer
 * administrador poderia criar um igual. `PLATFORM_OWNER_USER_IDS` sobrescreve o padrão.
 */
const DEFAULT_OWNER_ID = '69f91952d9a256cc770d7431';

export function isPlatformOwner(userId: string | undefined): boolean {
  const ids = (process.env.PLATFORM_OWNER_USER_IDS || DEFAULT_OWNER_ID).split(',').map((s) => s.trim());
  return !!userId && ids.includes(userId);
}
