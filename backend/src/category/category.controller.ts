import { Controller, Get, Post, Body, Put, Delete, Param } from '@nestjs/common';
import { CategoryService, } from './category.service';

@Controller('categories')
export class CategoryController {
    constructor(private readonly categoryService: CategoryService) { }

    @Get()
    getAll() {
        return this.categoryService.findAll();
    }

    @Post()
    create(@Body('name') name: string) {
        return this.categoryService.create(name);
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() body: { name: string }) {
        return this.categoryService.update(+id, body.name);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.categoryService.remove(+id);
    }
}