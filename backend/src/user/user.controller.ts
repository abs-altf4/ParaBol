import { Body, Controller, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { UserRole } from './user.entity';

@Controller('auth')
export class UserController {
    constructor(private authService: UserService) { }

    @Post('/signup')
    signup(@Body() body: any) {
        const role = body.role === 'admin' ? UserRole.ADMIN : UserRole.USER;
        return this.authService.signup(body.email, body.password, role);
    }

    @Post('/signin')
    signin(@Body() body: any) {
        return this.authService.signin(body.email, body.password);
    }
}