import { Family } from 'src/family/entities/family.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Follower } from './follower.entity';
import { FileEntity } from 'src/file/entities/file.entity';
import { CommentUser } from 'src/comment/entities/comment.user.entity';
import { CommentReact } from 'src/comment-react/entities/comment-react.entity';
import { PostReact } from 'src/comment-react/entities/post-react.entity';
import { Gender } from 'src/GraphQl/user-gql/UserObj';
import { Room } from 'src/rooms/entities/room.entity';
import { Chat } from 'src/chat/entities/chat.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 50 })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  @Index()
  username!: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  @Index()
  email!: string;

  @Column({ type: 'varchar', nullable: true })
  picture!: string;

  @Column({ type: 'int' })
  age!: number;

  @Column({ type: 'enum', enum: Gender })
  @Index()
  gender!: Gender;

  @Column({ type: 'varchar' })
  password!: string;

  @Column({ type: 'varchar', default: 1, nullable: false })
  version!: string;

  @OneToMany(() => Follower, (follow) => follow.followingUser)
  followers!: Follower[];

  @OneToMany(() => Follower, (follow) => follow.followerUser)
  following!: Follower[];

  followersCount!: number;

  followingCount!: number;

  @OneToMany(() => FileEntity, (file) => file.user)
  files!: FileEntity[];

  @OneToOne(() => Family, (family) => family.user)
  family!: Family;

  @OneToMany(() => CommentUser, (commentUser) => commentUser.user)
  comments!: CommentUser[];

  @OneToMany(() => CommentReact, (commentReact) => commentReact.user)
  commentreactions!: CommentReact[];

  @OneToMany(() => Room, (room) => room.user, { cascade: true })
  rooms!: Room[];

  @OneToMany(() => PostReact, (postReact) => postReact.user)
  postreactions!: PostReact[];

  @OneToMany(() => Chat, (chat) => chat.user)
  chats!: Chat[];

  @CreateDateColumn({ type: 'timestamp', update: false })
  @Index()
  created_at!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at!: Date;

  @Column({ type: 'boolean', default: false })
  @Index()
  isAdmin!: boolean;

  @Column({ type: 'boolean', default: false })
  @Index()
  canPost!: boolean;

  @Column({ type: 'varchar', nullable: true })
  refreshToken!: string;
}

/**
 * For ManyToMany follows in an entity
 */
//  @VirtualColumn({
//     query: (alias) =>
//       `SELECT COUNT(*) FROM user_follow WHERE user_follow.user_id = ${alias}.id`,
//   })
//   followersCount!: number;

//   @VirtualColumn({
//     query: (alias) =>
//       `SELECT COUNT(*) FROM user_follow WHERE user_follow.follower_id = ${alias}.id`,
//   })
//   followingCount!: number;

/**
 * For Separate entity
 */
//  @VirtualColumn({
//     query: (alias) =>
//       `SELECT COUNT(*) FROM follow WHERE follow."followingId" = ${alias}.id`,
//   })
//   followersCount!: number;

//   @VirtualColumn({
//     query: (alias) =>
//       `SELECT COUNT(*) FROM follow WHERE follow."followerId" = ${alias}.id`,
//   })
//   followingCount!: number;
