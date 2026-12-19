import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';
import { ChangePass } from 'src/login.details';
import { Follower } from './entities/follower.entity';
import { TokenService } from 'src/token/token.service';
import { CustomConfiguration } from 'src/custom-config/custom.Config.Service';
// import { RedisService } from 'Redis/redis.service';

export interface Follow {
  followerId: string;
  followingId: string;
}

@Injectable()
export class UserService {
  constructor(
    private readonly tokenServ: TokenService,
    private configServ: CustomConfiguration,
    private data: DataSource,
    // private redis: RedisService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const backUser = await this.checkOneForReg(
      createUserDto.username,
      createUserDto.email,
    );
    if (!backUser) {
      const hash_password: string = await bcrypt.hash(
        createUserDto.password,
        this.configServ.salt!,
      );
      const new_user = {
        ...createUserDto,
        password: hash_password,
      };
      const new_user_stored = await this.data.manager.save(User, new_user);
      const token = this.tokenServ.generateToken({
        login: new_user_stored.email,
        password: '',
      });
      const user: User = new User();
      user.name = createUserDto.name;
      user.username = createUserDto.username;
      user.email = createUserDto.email;
      user.gender = createUserDto.gender;
      user.age = createUserDto.age;
      return { token: token, user };
    }
  }

  async findAll(): Promise<User[]> {
    const users = await this.data.manager.find(User, {
      select: [
        'age',
        'canPost',
        'created_at',
        'email',
        'gender',
        'id',
        'isAdmin',
        'name',
        'updated_at',
        'username',
      ],
    });

    // users.forEach((control) => {
    //   control.created_at = undefined!;
    //   control.updated_at = undefined!;
    //   control.password = undefined!;
    //   // control.age = undefined!;
    // });

    return users;
  }

  async findOneInternally(login: string): Promise<User> {
    const user = await this.data.manager
      .createQueryBuilder(User, 'user')
      .where('user.username = :username', { username: login })
      .orWhere('user.email = :email', { email: login })
      .getOne();

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    return user;
  }

  async findOneByUuid(uuid: string): Promise<User> {
    const user = await this.data.manager
      .createQueryBuilder(User, 'user')
      .where('user.id = :uuid', { uuid: uuid })
      .select([
        'user.id',
        'user.username',
        'user.name',
        'user.created_at',
        'user.updated_at',
        'user.email',
        'user.age',
        'user.gender',
        'user.isAdmin',
        'user.canPost',
      ])
      .getOne();

    if (!user) {
      throw new NotFoundException('user not found!');
    }
    return user;
  }

  async findOneForGraph(login: string, sel: string[]) {
    const filtered = sel.map((f) => f.replace(/\b(?=([a-zA-Z]))/, 'user.'));
    const user = await this.data.manager
      .createQueryBuilder(User, 'user')
      .where('user.username = :username', { username: login })
      .orWhere('user.email = :email', { email: login })
      .orWhere('user.name = :name', { name: login })
      .select([...filtered])
      .getOne();

    if (!user) {
      throw new NotFoundException('user not found!');
    }

    return user;
  }

  async findOneWithQuery(login: string) {
    const user = await this.data.manager
      .createQueryBuilder(User, 'user')
      .where('user.username = :username', { username: login })
      .orWhere('user.email = :email', { email: login })
      .orWhere('user.name = :name', { name: login })
      .select([
        'user.id',
        'user.username',
        'user.name',
        'user.created_at',
        'user.updated_at',
        'user.email',
        'user.age',
        'user.gender',
        'user.isAdmin',
        'user.canPost',
      ])
      .getOne();

    if (!user) {
      throw new NotFoundException('user not found!');
    }

    return user;
    // const { id: idt, isAdmin: admin, name: per } = user
    // const userData = { idt, admin, per }
    // return userData
  }

  async followUser({ followerId, followingId }: Follow): Promise<Follower> {
    if (followerId === followingId)
      throw new BadRequestException('You cannot follow yourself!');

    const exists = await this.data.manager.findOne(Follower, {
      where: { followerId, followingId },
    });

    if (exists) throw new BadRequestException('Already following!');

    const result = this.data.manager.create(Follower, {
      followerId,
      followingId,
    });

    return await this.data.manager.save(Follower, result);
  }

  async unFollowUser({ followerId, followingId }: Follow): Promise<string> {
    const isDeleted = await this.data.manager.delete(Follower, {
      followerId,
      followingId,
    });

    if (isDeleted.affected === 0) {
      throw new BadRequestException('Not such relation found between users!');
    }
    return 'User unfollowed successfully!';
  }

  async checkOneForReg(username: string, email: string): Promise<User | null> {
    const user = await this.data.manager.findOne(User, {
      where: [{ email: email }, { username: username }],
    });
    if (user) {
      if (user.email === email) {
        throw new BadRequestException('Email already exists!');
      } else if (user.username === username) {
        throw new BadRequestException('Username already exists!');
      }
    }
    return null;
  }

  async getFollowers(
    userId: string,
    fetch?: number,
    page?: number,
  ): Promise<User[]> {
    const page_num = page! - 1;
    const offset = page_num * fetch!;

    const user = await this.data.manager.find(Follower, {
      where: { followingId: userId },
      relations: ['followerUser'],
    });
    if (user.length === 0) {
      throw new NotFoundException("You don't have any followers yet!");
    }
    return user.map((e) => ({ ...e.followerUser, password: '' }));
  }

  async getFollowing(
    userId: string,
    fetch?: number,
    page?: number,
  ): Promise<User[]> {
    const page_num = page! - 1;
    const offset = page_num * fetch!;

    const user = await this.data.manager.find(Follower, {
      where: { followerId: userId },
      relations: ['followingUser'],
    });

    if (user.length === 0) {
      throw new NotFoundException("You're not following anyone yet!");
    }

    return user.map((e) => ({ ...e.followingUser, password: '' }));
  }

  async update({
    name,
    age,
    gender,
    email,
    username,
  }: UpdateUserDto): Promise<undefined | string> {
    const exists = await this.data.manager.findOne(User, {
      where: { email: email },
    });
    if (exists) {
      exists.name = name || exists.name;
      exists.age = age || exists.age;
      exists.gender = gender || exists.gender;
      exists.username = username || exists.username;

      await this.data.manager.save(User, exists);
      // await this.redis.set(key.highWatermarkKey, exists.version)
      // const hw = `user:${exists.id}:high_watermark`
      // const dataKey = `user:${exists.id}:data`
      // await this.redis.eval(`
      //   local hw = redis.call('GET', KEYS[1]) or 0
      //   if tonumber(ARGV[1]) > tonumber(hw) then
      //     redis.call('SET', KEYS[1], ARGV[1]) 
      //     redis.call('DEL', KEYS[2])
      //     return 1
      //   end
      //   return 0
      //   `,
      //   { keys: [hw, dataKey], arguments: [exists.version.toString()] },
      // );
      return 'Successfully Updated!';
    } else {
      return undefined;
    }
  }

  /**
   * Confirmation of the client's data or their existence must be done first
   * before using this endpoint for new password change
   **/
  async updatePass({
    email,
    password,
  }: ChangePass): Promise<string | undefined> {
    const user = await this.data.manager.findOne(User, {
      where: {
        email: email,
      },
    });
    if (user) {
      const new_pass: string = await bcrypt.hash(
        password,
        this.configServ.salt!,
      );
      user.password = new_pass;
      await this.data.manager.save(User, user);
      return 'Successfully changed!';
    }
    throw new NotFoundException('user not found!');
  }

  async remove(email: string): Promise<User | undefined> {
    const exists = await this.data.manager.findOne(User, {
      where: { email: email },
    });
    if (exists) {
      return await this.data.manager.remove(User, exists);
    }
  }
}

// Correct query display with relation joined
// const user = await this.userRepository
//   .createQueryBuilder('user')
//   .leftJoinAndSelect('user.followers', 'followers') // alias work only when .execute() is used (followers is alias)
//   .leftJoinAndSelect('user.following', 'following') // Same as above
//   .leftJoinAndSelect('user.family', 'f3')
//   .loadRelationCountAndMap('user.followersCount', 'user.followers')
//   .loadRelationCountAndMap('user.followingCount', 'user.following')
//   .where('user.username = :username', { username: login })
//   .getOne();
