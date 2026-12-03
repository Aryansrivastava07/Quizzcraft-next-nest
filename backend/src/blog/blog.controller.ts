import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { TokenPayload } from '../auth/interfaces/TokenPayload.interface';
import { ArticleDto, FeedbackDto } from './blog.dto';
import { BlogService } from './blog.service';

type Session = { user: TokenPayload };
@Controller('api/blog')
export class BlogController {
  constructor(private blog: BlogService) {}

  @Get('posts') async list() {
    return { message: 'Published articles', data: await this.blog.list() };
  }
  @Get('posts/:slug') async article(@Param('slug') slug: string) {
    return { message: 'Article', data: await this.blog.article(slug) };
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  @Header('Cache-Control', 'private, no-store')
  async mine(@Req() req: Session) {
    return {
      message: 'Your submissions',
      data: await this.blog.mine(req.user.userId),
    };
  }
  @UseGuards(JwtAuthGuard)
  @Post('mine')
  async create(@Req() req: Session, @Body() dto: ArticleDto) {
    return {
      message: 'Draft saved',
      data: await this.blog.create(req.user.userId, dto),
    };
  }
  @UseGuards(JwtAuthGuard)
  @Patch('mine/:id')
  async edit(
    @Req() req: Session,
    @Param('id') id: string,
    @Body() dto: ArticleDto,
  ) {
    return {
      message: 'Draft saved',
      data: await this.blog.save(req.user.userId, id, dto, false),
    };
  }
  @UseGuards(JwtAuthGuard)
  @Post('mine/:id/submit')
  async submit(
    @Req() req: Session,
    @Param('id') id: string,
    @Body() dto: ArticleDto,
  ) {
    return {
      message: 'Submitted for review',
      data: await this.blog.save(req.user.userId, id, dto, true),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('review')
  @Header('Cache-Control', 'private, no-store')
  async queue(@Req() req: Session) {
    return {
      message: 'Awaiting review',
      data: await this.blog.queue(req.user.userId),
    };
  }
  @UseGuards(JwtAuthGuard)
  @Post('review/:id/publish')
  async publish(@Req() req: Session, @Param('id') id: string) {
    return {
      message: 'Article published',
      data: await this.blog.review(req.user.userId, id),
    };
  }
  @UseGuards(JwtAuthGuard)
  @Post('review/:id/return')
  async revise(
    @Req() req: Session,
    @Param('id') id: string,
    @Body() dto: FeedbackDto,
  ) {
    return {
      message: 'Returned for revision',
      data: await this.blog.review(req.user.userId, id, dto.feedback),
    };
  }
}
