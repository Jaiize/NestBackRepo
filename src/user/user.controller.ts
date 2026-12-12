import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Res,
} from '@nestjs/common';
import { Follow, UserService } from './user.service';
import { User } from './entities/user.entity';
import { PoliciesGuard } from 'src/auth/Policies.Guard';
import { CheckPolicies } from 'src/auth/Policy.check';
import { PolicyManage } from 'src/auth/casl/casl-manage.factory/Policy.manage';
import { ChangePass } from 'src/login.details';
import { Public } from 'src/auth/public.decorator';
import { Follower } from './entities/follower.entity';
import { Response } from 'express';
import { CreateUserDto } from './dto/create-user.dto';
import { ApiBearerAuth, ApiProperty } from '@nestjs/swagger';

@ApiBearerAuth('access_token')
@Controller('api/user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  @Public()
  async toCreate(@Body() createUserDto: CreateUserDto, @Res() res: Response) {
    const fetch = this.userService.register(createUserDto);
    await fetch.then((a) => {
      res.header('Authorization', `Bearer ${a?.token}`);
      res.json({ token: a?.token, user: a?.user });
    });
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(new PolicyManage())
  @Get()
  async toFindAllUsers(): Promise<User[]> {
    return await this.userService.findAll();
  }

  @ApiProperty({ example: '4exgd-5f6r3-d8v3', description: 'UUID' })
  @Get('getone/:uuid')
  async toFindOneUuid(@Param('uuid') uuid: string): Promise<User> {
    return await this.userService.findOneByUuid(uuid);
  }

  @Get(':info')
  async toFindOneForOutput(@Param('info') info: string): Promise<User> {
    return await this.userService.findOneWithQuery(info);
  }

  @Post('follow')
  async toFollowUser(@Body() follow: Follow): Promise<Follower> {
    return await this.userService.followUser(follow);
  }

  @Post('unfollow')
  async toUnfollowUser(@Body() follow: Follow, @Res() res: Response) {
    const result = await this.userService.unFollowUser(follow);
    return res.json(result);
  }

  @Get('pull/followers/:id')
  async toGetFollowers(@Param('id') userId: string): Promise<User[]> {
    return this.userService.getFollowers(userId);
  }

  @Get('pull/following/:id')
  async toGetFollowing(@Param('id') userId: string): Promise<User[]> {
    return this.userService.getFollowing(userId);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(new PolicyManage())
  @Patch()
  async toUpdate(@Body() find: User): Promise<string | undefined> {
    return await this.userService.update(find);
  }

  /**
   * Remember that this route is not protected by any guard, and needs strict client-filtering
   * services or checkings before accessing.
   * @param change : object type of {email: string, password: string}
   * @returns : a string meassage "Successfully changed"
   */
  @Public()
  @Patch('auth/password/alt')
  async toUpdatePass(@Body() change: ChangePass): Promise<string | undefined> {
    return await this.userService.updatePass(change);
  }

  @UseGuards(PoliciesGuard)
  @CheckPolicies(new PolicyManage())
  @Delete()
  async toRemove(@Body() email: string): Promise<User | undefined> {
    return await this.userService.remove(email);
  }
}
