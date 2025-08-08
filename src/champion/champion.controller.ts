import { Controller, Get, Query } from "@nestjs/common";
import { ChampionService } from "./champion.service";


@Controller('champion')
export class ChampionController {
    constructor(private readonly championService: ChampionService) {}
    
    @Get('es')
    findByName(@Query('name') name: string) {
        return this.championService.filterChampsUsingES(name);
    }

    @Get('autocomplete')
    autocomplete(@Query('q') q: string) {
        return this.championService.autocompleteTitle(q);
    }

}