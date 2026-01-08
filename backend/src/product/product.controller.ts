import { Body, Controller, Get, Post, Put, Delete, Param, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProductService } from './product.service';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('products')
export class ProductController {
    constructor(private readonly productService: ProductService) { }

    @Get()
    getAll() {
        return this.productService.findAll();
    }

    @Post()
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads',
            filename: (req, file, cb) => {
                const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
                cb(null, `${randomName}${extname(file.originalname)}`);
            },
        }),
    }))
    create(
        @Body() body: any,
        @UploadedFile() file: Express.Multer.File,
    ) {
        const imageUrl = file ? `http://localhost:3000/uploads/${file.filename}` : "https://via.placeholder.com/150";

        return this.productService.create(body.name, body.price, imageUrl, body.categoryId);
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() body: any) {
        return this.productService.update(+id, body.name, body.price, body.categoryId);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.productService.remove(+id);
    }
}