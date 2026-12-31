import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { CreateTenantRequestDto } from './dto/create-tenant-request.dto';
import { BootstrapOwnerDto } from './dto/bootstrap-owner.dto';
import { UsersService } from '../users/users.service';
import { UpdateBrandingDto } from './dto/update-branding.dto';
import { UpdateIdentityDto } from './dto/update-identity.dto';
import { OwnTenantGuard, PlatformOwnerGuard } from '../auth/tenant-access.guard';
import { TenantId } from '../common/decorators/tenant-id.decorator';
import { UpdateFiscalConfigDto } from './dto/update-fiscal-config.dto';
import { UpdateLoyaltyConfigDto } from './dto/update-loyalty-config.dto';
import { UpdatePricingDisplayDto } from './dto/update-pricing-display.dto';
import { UpdateShippingConfigDto } from './dto/update-shipping-config.dto';
import { UpdateAnalyticsConfigDto } from './dto/update-analytics-config.dto';
import { UpdateStorefrontConfigDto } from './dto/update-storefront-config.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { TenantsService } from './tenants.service';

import { SkipSubscriptionCheck } from '../common/decorators/skip-subscription-check.decorator';
import { Audited } from '../audit/audited.decorator';

/* ------------------------------------------------------------------ */
/*  Protected routes (admin only)                                     */
/* ------------------------------------------------------------------ */

@ApiTags('tenants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, OwnTenantGuard)
@Roles('admin')
@Controller('tenants')
@SkipSubscriptionCheck()
export class TenantsController {
  constructor(private readonly tenants: TenantsService) {}

  @UseGuards(PlatformOwnerGuard)
  @Audited('tenants.create')
  @Post()
  create(@Body() dto: CreateTenantDto) {
    return this.tenants.create(dto);
  }

  @UseGuards(PlatformOwnerGuard)
  @Get()
  findAll(@Query() q: PaginationQueryDto) {
    return this.tenants.list(q.page, q.limit, q.search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tenants.findById(id);
  }

  @UseGuards(PlatformOwnerGuard)
  @Audited('tenants.update')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTenantDto) {
    return this.tenants.update(id, dto);
  }

  /** Sem `:id` de propósito: só altera a loja do próprio login (o JwtAuthGuard confere). */
  @Audited('tenants.updateIdentity')
  @Patch('current/identity')
  updateIdentity(@TenantId() tenantId: string, @Body() dto: UpdateIdentityDto) {
    return this.tenants.updateIdentity(tenantId, dto);
  }

  @Audited('tenants.updateBranding')
  @Patch(':id/branding')
  updateBranding(@Param('id') id: string, @Body() dto: UpdateBrandingDto) {
    return this.tenants.updateBranding(id, dto);
  }

  @Audited('tenants.updateFiscalConfig')
  @Patch(':id/fiscal')
  updateFiscalConfig(@Param('id') id: string, @Body() dto: UpdateFiscalConfigDto) {
    return this.tenants.updateFiscalConfig(id, dto);
  }

  @Audited('tenants.updateLoyaltyConfig')
  @Patch(':id/loyalty')
  updateLoyaltyConfig(@Param('id') id: string, @Body() dto: UpdateLoyaltyConfigDto) {
    return this.tenants.updateLoyaltyConfig(id, dto);
  }

  @Audited('tenants.updatePricingDisplay')
  @Patch(':id/pricing-display')
  updatePricingDisplay(@Param('id') id: string, @Body() dto: UpdatePricingDisplayDto) {
    return this.tenants.updatePricingDisplay(id, dto);
  }

  @Audited('tenants.updateShippingConfig')
  @Patch(':id/shipping')
  updateShippingConfig(@Param('id') id: string, @Body() dto: UpdateShippingConfigDto) {
    return this.tenants.updateShippingConfig(id, dto);
  }

  @Audited('tenants.updateAnalyticsConfig')
  @Patch(':id/analytics')
  updateAnalyticsConfig(@Param('id') id: string, @Body() dto: UpdateAnalyticsConfigDto) {
    return this.tenants.updateAnalyticsConfig(id, dto);
  }

  @Audited('tenants.updateStorefrontConfig')
  @Patch(':id/storefront')
  updateStorefrontConfig(@Param('id') id: string, @Body() dto: UpdateStorefrontConfigDto) {
    return this.tenants.updateStorefrontConfig(id, dto);
  }

  @UseGuards(PlatformOwnerGuard)
  @Audited('tenants.softDelete')
  @Delete(':id')
  async softDelete(@Param('id') id: string) {
    await this.tenants.update(id, { active: false });
    return { message: 'Tenant deactivated' };
  }
}

/* ------------------------------------------------------------------ */
/*  Public routes (no auth)                                           */
/* ------------------------------------------------------------------ */

@ApiTags('tenants')
@Controller('public/tenants')
export class PublicTenantsController {
  constructor(
    private readonly tenants: TenantsService,
    private readonly users: UsersService,
  ) {}

  @Get()
  listPublicActive() {
    return this.tenants.listPublicActive();
  }

  @Get(':slug')
  getPublicBranding(@Param('slug') slug: string) {
    return this.tenants.getPublicBranding(slug);
  }

  @Post('request')
  createTenantRequest(@Body() dto: CreateTenantRequestDto) {
    return this.tenants.createTenantRequest(dto);
  }

  /**
   * One-shot bootstrap for a brand-new tenant's first admin login — there is no other way
   * to get a token scoped to a tenant that has zero users yet. `UsersService.bootstrapOwner`
   * refuses once the tenant has any user, so this can never be replayed against a live tenant.
   */
  @Post(':slug/bootstrap-owner')
  async bootstrapOwner(@Param('slug') slug: string, @Body() dto: BootstrapOwnerDto) {
    const tenant = await this.tenants.findBySlug(slug);
    if (!tenant || !tenant.active) throw new NotFoundException('Tenant não encontrado');
    return this.users.bootstrapOwner(tenant._id.toString(), dto);
  }
}
