import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

function Trim() {
  return Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );
}
export class ArticleDto {
  @Trim() @IsString() @Length(1, 120) title!: string;
  @Trim() @IsString() @Length(1, 240) description!: string;
  @Trim() @IsString() @Length(1, 50000) body!: string;
}
export class FeedbackDto {
  @Trim() @IsString() @Length(1, 2000) feedback!: string;
}
