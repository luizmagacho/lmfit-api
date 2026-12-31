import { ForbiddenException } from '@nestjs/common';
import { OwnTenantGuard, PlatformOwnerGuard } from './tenant-access.guard';

const OWNER = '69f91952d9a256cc770d7431';
const ctx = (user: object | undefined, params: object = {}) =>
  ({ switchToHttp: () => ({ getRequest: () => ({ user, params }) }) }) as never;
const admin = { sub: 'outro-admin', tenantId: 'loja-a', email: 'magacholuiz@gmail.com' };

describe('acesso às lojas', () => {
  const own = new OwnTenantGuard();
  const platform = new PlatformOwnerGuard();

  it('administrador comum só alcança a própria loja', () => {
    expect(own.canActivate(ctx(admin, { id: 'loja-a' }))).toBe(true);
    expect(() => own.canActivate(ctx(admin, { id: 'loja-b' }))).toThrow(ForbiddenException);
  });

  it('o mesmo e-mail do dono não dá acesso: vale o ID', () => {
    expect(() => platform.canActivate(ctx(admin))).toThrow(ForbiddenException);
  });

  it('o dono da plataforma alcança qualquer loja', () => {
    const owner = { sub: OWNER, tenantId: 'loja-a' };
    expect(own.canActivate(ctx(owner, { id: 'loja-b' }))).toBe(true);
    expect(platform.canActivate(ctx(owner))).toBe(true);
  });
});
