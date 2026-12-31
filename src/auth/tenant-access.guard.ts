import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import type { JwtUserPayload } from './jwt-user.payload';
import { isPlatformOwner } from './platform-owner';

type AuthedRequest = Request & { user?: JwtUserPayload };

/** Rotas com `:id` de loja: o administrador só alcança a própria; o dono da plataforma, todas. */
@Injectable()
export class OwnTenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user, params } = context.switchToHttp().getRequest<AuthedRequest>();
    if (!user) throw new ForbiddenException();
    if (!params?.id || params.id === user.tenantId || isPlatformOwner(user.sub)) return true;
    throw new ForbiddenException('Você só tem acesso à sua própria loja');
  }
}

/** Operações de plataforma: criar, listar, apagar lojas e mudar plano ou limites. */
@Injectable()
export class PlatformOwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<AuthedRequest>();
    if (isPlatformOwner(user?.sub)) return true;
    throw new ForbiddenException('Ação restrita ao administrador da plataforma');
  }
}
