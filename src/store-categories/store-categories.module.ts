import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from '../products/schemas/product.schema';
import { StoreCategoriesController } from './store-categories.controller';
import { StoreCategoriesService } from './store-categories.service';
import { StoreCategory, StoreCategorySchema } from './store-category.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: StoreCategory.name, schema: StoreCategorySchema },
      { name: Product.name, schema: ProductSchema },
    ]),
  ],
  controllers: [StoreCategoriesController],
  providers: [StoreCategoriesService],
  exports: [StoreCategoriesService],
})
export class StoreCategoriesModule {}
