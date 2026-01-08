import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Injectable()
export class CategoryService {
    constructor(
        @InjectRepository(Category)
        private categoryRepository: Repository<Category>,
    ) { }

    findAll() {
        return this.categoryRepository.find();
    }

    create(name: string) {
        const cat = this.categoryRepository.create({ name });
        return this.categoryRepository.save(cat);
    }

    update(id: number, name: string) {
        return this.categoryRepository.update(id, { name });
    }

    remove(id: number) {
        return this.categoryRepository.delete(id);
    }
}