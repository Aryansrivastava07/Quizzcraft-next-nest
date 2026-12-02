import { Module } from '@nestjs/common';
import { Connection } from 'mongoose';
import { DbModule } from '../db/db.module';
import { UserSchema } from '../schemas/user.schema';
import { migrateBlog } from './seed';
import { blogSchema } from './blog.schema';
import { BlogController } from './blog.controller';
import { BlogService } from './blog.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Module({
  imports: [DbModule],
  controllers: [BlogController],
  providers: [
    BlogService,
    JwtAuthGuard,
    {
      provide: 'BLOG_MODEL',
      inject: ['DATABASE_CONNECTION'],
      useFactory: async (db: Connection) => {
        const posts = db.model('BlogPost', blogSchema);
        await migrateBlog(posts);
        return posts;
      },
    },
    {
      provide: 'USER_MODEL',
      inject: ['DATABASE_CONNECTION'],
      useFactory: (db: Connection) => db.model('User', UserSchema),
    },
  ],
})
export class BlogModule {}
