import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { OrderService } from './order.service';

@Controller('orders')
export class OrderController {
    constructor(private readonly orderService: OrderService) { }

    @Get()
    getAll() {
        return this.orderService.findAll();
    }

    @Post()
    create(@Body() body: { email: string; productIds: number[] }) {
        return this.orderService.createOrder(body.email, body.productIds);
    }

    // Silme işlemi
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.orderService.remove(+id);
    }
}