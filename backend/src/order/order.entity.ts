import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToMany, JoinTable } from 'typeorm'; import { Product } from '../product/product.entity';

@Entity()
export class Order {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn()
    orderDate: Date;

    @Column()
    customerEmail: string;
    @ManyToMany(() => Product, (product) => product.orders)
    @JoinTable()
    products: Product[];
}