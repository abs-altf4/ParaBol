import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

@Injectable()
export class ProductService {
    constructor(
        @InjectRepository(Product)
        private productRepository: Repository<Product>,
    ) { }

    findAll() {
        return this.productRepository.find({ relations: ['category'] });
    }

    create(name: string, price: number, imageUrl: string, categoryId: number) {
        const prod = this.productRepository.create({
            name,
            price: +price,
            imageUrl,
            category: { id: +categoryId },
        });
        return this.productRepository.save(prod);
    }

    update(id: number, name: string, price: number, categoryId: number) {
        return this.productRepository.update(id, {
            name,
            price: +price,
            category: { id: +categoryId },
        });
    }

    remove(id: number) {
        return this.productRepository.delete(id);
    }
}