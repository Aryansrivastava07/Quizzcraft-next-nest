import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { isObjectIdOrHexString, Model } from 'mongoose';
import { User } from '../schemas/user.schema';
import { ArticleDto } from './blog.dto';
import { BlogPost } from './blog.schema';

const summary = 'title description author slug publishedAt updatedAt -_id';

@Injectable()
export class BlogService {
  constructor(
    @Inject('BLOG_MODEL') private posts: Model<BlogPost>,
    @Inject('USER_MODEL') private users: Model<User>,
  ) {}

  list() {
    return this.posts
      .find({ status: 'published' })
      .select(summary)
      .sort({ publishedAt: -1, slug: 1 })
      .lean();
  }
  async article(slug: string) {
    const post = await this.posts
      .findOne({ slug, status: 'published' })
      .select(summary + ' body coverImage')
      .lean();
    if (!post) throw new NotFoundException('Article not found');
    return post;
  }
  mine(authorId: string) {
    return this.posts.find({ authorId }).sort({ updatedAt: -1 }).lean();
  }
  async create(authorId: string, article: ArticleDto) {
    const author = await this.users
      .findById(authorId)
      .select('username fullName')
      .lean();
    if (!author) throw new UnauthorizedException();
    return this.posts.create({
      ...article,
      authorId,
      author: author.fullName || author.username,
      status: 'draft',
    });
  }
  async save(
    authorId: string,
    id: string,
    article: ArticleDto,
    submit: boolean,
  ) {
    this.checkId(id);
    const post = await this.posts.findOneAndUpdate(
      { _id: id, authorId, status: { $in: ['draft', 'returned'] } },
      { $set: { ...article, ...(submit ? { status: 'submitted' } : {}) } },
      { returnDocument: 'after' },
    );
    if (!post) throw new NotFoundException('Editable draft not found');
    return post;
  }
  private checkId(id: string) {
    if (!isObjectIdOrHexString(id))
      throw new NotFoundException('Submission not found');
  }
  private async requireAdmin(id: string) {
    const user = await this.users
      .findById(id)
      .select('role isSuperAdmin')
      .lean();
    if (
      user?.role !== 'SUPER_ADMIN' &&
      !(user as typeof user & { isSuperAdmin?: boolean })?.isSuperAdmin
    )
      throw new ForbiddenException('Site administrator access required');
  }
  async queue(admin: string) {
    await this.requireAdmin(admin);
    return this.posts
      .find({ status: 'submitted' })
      .sort({ updatedAt: 1 })
      .lean();
  }
  async review(admin: string, id: string, feedback?: string) {
    await this.requireAdmin(admin);
    this.checkId(id);
    const filter = { _id: id, status: 'submitted' } as const;
    const pending = await this.posts.findOne(filter).select('title').lean();
    if (!pending) throw new NotFoundException('Pending submission not found');
    const base =
      pending.title
        .normalize('NFKD')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'article';
    const update =
      feedback !== undefined
        ? { $set: { status: 'returned', feedback } }
        : {
            $set: {
              status: 'published',
              slug: base + '-' + id,
              publishedAt: new Date(),
            },
            $unset: { feedback: 1 },
          };
    try {
      const result = await this.posts.findOneAndUpdate(filter, update, {
        returnDocument: 'after',
      });
      if (!result) throw new ConflictException('Submission already reviewed');
      return result;
    } catch (err) {
      if ((err as { code?: number }).code === 11000)
        throw new ConflictException(
          'A published article already uses this title or description. Return the draft for revision.',
        );
      throw err;
    }
  }
}
