import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type StoreCategoryDocument = HydratedDocument<StoreCategory>;

/** Subcategoria da loja (ex.: as marcas LMFit e Muza): bolinha no topo que filtra os produtos. */
@Schema({ timestamps: true, collection: 'storecategories' })
export class StoreCategory {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ type: Boolean, default: true })
  active: boolean;

  /** Aparece como bolinha no topo da loja e do catálogo. */
  @Prop({ type: Boolean, default: false })
  featured: boolean;

  @Prop({ type: Number, default: 0 })
  highlightOrder: number;

  @Prop({ trim: true })
  logoUrl?: string;
}

export const StoreCategorySchema = SchemaFactory.createForClass(StoreCategory);
StoreCategorySchema.index({ tenantId: 1, slug: 1 }, { unique: true });
