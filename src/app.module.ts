import { Module } from '@nestjs/common';
import { PostModule } from './post/post.module';
import { ChampionModule } from './champion/champion.module';

@Module({
  imports: [PostModule, ChampionModule],
})
export class AppModule {}
