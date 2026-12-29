import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { StoreCategory, StoreCategoryDocument } from './store-category.schema';
import type { CreateStoreCategoryDto, UpdateStoreCategoryDto } from './store-category.dto';

export function slugify(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'categoria'
  );
}

@Injectable()
export class StoreCategoriesService {
  constructor(
    @InjectModel(StoreCategory.name) private readonly model: Model<StoreCategoryDocument>,
    @InjectModel(Product.name) private readonly products: Model<ProductDocument>,
  ) {}

  list(tenantId: string) {
    return this.model
      .find({ tenantId: new Types.ObjectId(tenantId) })
      .sort({ name: 1 })
      .lean()
      .exec();
  }

  async listPublic(tenantId: string) {
    const all = await this.list(tenantId);
    return all
      .filter((c) => c.active)
      .map((c) => ({
        id: String(c._id),
        name: c.name,
        slug: c.slug,
        featured: c.featured,
        highlightOrder: c.highlightOrder,
        logoUrl: c.logoUrl || null,
      }));
  }

  private async findOwn(tenantId: string, id: string) {
    const doc = Types.ObjectId.isValid(id)
      ? await this.model.findOne({ _id: id, tenantId: new Types.ObjectId(tenantId) }).exec()
      : null;
    if (!doc) throw new NotFoundException('Subcategoria não encontrada');
    return doc;
  }

  private async uniqueSlug(tenantId: string, base: string): Promise<string> {
    const tid = new Types.ObjectId(tenantId);
    let slug = base;
    for (let n = 2; await this.model.exists({ tenantId: tid, slug }); n++) slug = `${base}-${n}`;
    return slug;
  }

  async create(tenantId: string, dto: CreateStoreCategoryDto) {
    // Quem acabou de criar quer ver a bolinha no topo; entra no fim da fila.
    const featured = await this.model.countDocuments({ tenantId: new Types.ObjectId(tenantId), featured: true });
    return this.model.create({
      ...dto,
      tenantId: new Types.ObjectId(tenantId),
      featured: true,
      highlightOrder: featured,
      slug: await this.uniqueSlug(tenantId, slugify(dto.name)),
    });
  }

  /** O slug não muda na edição: links já compartilhados continuam valendo. */
  async update(tenantId: string, id: string, dto: UpdateStoreCategoryDto) {
    const doc = await this.findOwn(tenantId, id);
    doc.set(dto);
    return doc.save();
  }

  async remove(tenantId: string, id: string) {
    const doc = await this.findOwn(tenantId, id);
    const tid = new Types.ObjectId(tenantId);
    await this.products.updateMany({ tenantId: tid, storeCategoryId: doc._id }, { $unset: { storeCategoryId: 1 } });
    await doc.deleteOne();
    return { ok: true as const };
  }

  async setHighlights(tenantId: string, ids: string[]) {
    const tid = new Types.ObjectId(tenantId);
    const unique = [...new Set(ids)];
    const found = await this.model.countDocuments({ tenantId: tid, _id: { $in: unique } });
    if (found !== unique.length) throw new BadRequestException('Destaque desconhecido');
    await this.model.updateMany({ tenantId: tid }, { $set: { featured: false, highlightOrder: 0 } });
    await Promise.all(
      unique.map((id, i) =>
        this.model.updateOne({ tenantId: tid, _id: id }, { $set: { featured: true, highlightOrder: i } }),
      ),
    );
    return { ok: true as const };
  }

  async assignProducts(tenantId: string, id: string, productIds: string[]) {
    const doc = await this.findOwn(tenantId, id);
    const res = await this.products.updateMany(
      { tenantId: new Types.ObjectId(tenantId), _id: { $in: productIds.map((p) => new Types.ObjectId(p)) } },
      { $set: { storeCategoryId: doc._id } },
    );
    return { updated: res.modifiedCount };
  }
}
