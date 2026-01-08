import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Order } from './order.entity';
import { Product } from '../product/product.entity';

@Injectable()
export class OrderService {
    constructor(
        @InjectRepository(Order)
        private orderRepo: Repository<Order>,
        @InjectRepository(Product)
        private productRepo: Repository<Product>,
    ) { }

    findAll() {
        return this.orderRepo.find({
            relations: ['products'],
            order: { orderDate: 'DESC' }
        });
    }

    async createOrder(customerEmail: string, productIds: number[]) {
        const products = await this.productRepo.findBy({
            id: In(productIds),
        });

        const newOrder = this.orderRepo.create({
            customerEmail,
            products,
        });

        return this.orderRepo.save(newOrder);
    }
    remove(id: number) {
        return this.orderRepo.delete(id);
    }
}