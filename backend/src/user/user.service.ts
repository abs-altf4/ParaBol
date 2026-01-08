import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private repo: Repository<User>,
        private jwtService: JwtService,
    ) { }

    async signup(email: string, password: string, role: UserRole) {
        const existingUser = await this.repo.findOne({ where: { email } });
        if (existingUser) {
            throw new BadRequestException('Bu email zaten kullanımda!');
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = this.repo.create({ email, password: hashedPassword, role });
        return this.repo.save(user);
    }

    async signin(email: string, password: string) {
        const user = await this.repo.findOne({ where: { email } });
        if (!user) {
            throw new UnauthorizedException('Kullanıcı bulunamadı!');
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new UnauthorizedException('Hatalı şifre!');
        }
        const payload = { sub: user.id, email: user.email, role: user.role };
        return {
            access_token: await this.jwtService.signAsync(payload),
            role: user.role,
            email: user.email
        };
    }
}