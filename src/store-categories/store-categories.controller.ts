import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Audited } from '../audit/audited.decorator';
import { TenantId } from '../common/decorators/tenant-id.decorator';
import { StoreCategoriesService } from './store-categories.service';
import {
  AssignProductsDto,
  CreateStoreCategoryDto,
  SetHighlightsDto,
  UpdateStoreCategoryDto,
} from './store-category.dto';

@ApiTags('store-categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'staff')
@Controller('store-categories')
export class StoreCategoriesController {
  constructor(private readonly categories: StoreCategoriesService) {}

  @Get()
  list(@TenantId() tenantId: string) {
    return this.categories.list(tenantId);
  }

  @Audited('storeCategories.create')
  @Post()
  create(@Body() dto: CreateStoreCategoryDto, @TenantId() tenantId: string) {
    return this.categories.create(tenantId, dto);
  }

  @Audited('storeCategories.setHighlights')
  @Put('highlights')
  setHighlights(@Body() dto: SetHighlightsDto, @TenantId() tenantId: string) {
    return this.categories.setHighlights(tenantId, dto.ids);
  }

  @Audited('storeCategories.update')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateStoreCategoryDto, @TenantId() tenantId: string) {
    return this.categories.update(tenantId, id, dto);
  }

  @Audited('storeCategories.delete')
  @Delete(':id')
  remove(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.categories.remove(tenantId, id);
  }

  @Audited('storeCategories.assignProducts')
  @Post(':id/products')
  assign(@Param('id') id: string, @Body() dto: AssignProductsDto, @TenantId() tenantId: string) {
    return this.categories.assignProducts(tenantId, id, dto.productIds);
  }
}
