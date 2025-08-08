import { Logger, Module } from '@nestjs/common';
import { LoggerModule } from 'src/logger/logger.module';
import { ChampionController } from './champion.controller';
import { ChampionService } from './champion.service';

@Module({
    imports: [LoggerModule],
    controllers: [ChampionController],
    providers: [ChampionService],
})
export class ChampionModule {
    
}
