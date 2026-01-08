import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CategoryModule } from './category/category.module';
import { ProductModule } from './product/product.module';
import { UserModule } from './user/user.module';
import { OrderModule } from './order/order.module';
import { Category } from './category/category.entity';
import { Product } from './product/product.entity';
import { User } from './user/user.entity';
import { Order } from './order/order.entity';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      url: 'postgresql://neondb_owner:npg_QcuT3qLHlGj6@ep-floral-glitter-agotqfjc-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require',
      entities: [Category, Product, User, Order],
      synchronize: true,
      ssl: {
        rejectUnauthorized: false,
      },
    }),
    CategoryModule,
    ProductModule,
    UserModule,
    OrderModule,
  ],
})
export class AppModule { }