import { Controller, Get, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { PostService } from './post.service';
import { FilterPostDto } from './dto/filter-post.dto';

@Controller('post')
export class PostController {
    constructor(private readonly postService: PostService) {}

    @Get()
    @UsePipes(new ValidationPipe({ transform: true })) 
    getFilteredPosts(@Query() filterDto: FilterPostDto) {
        return this.postService.filterPosts(filterDto);
    }

    @Get('es')
    getFilteredPostsES(@Query() filterDto: FilterPostDto) {
        return this.postService.filterPostsUsingES(filterDto);
    }

    @Get('autocomplete')
    autocomplete(@Query('q') q: string) {
        return this.postService.autocompleteTitle(q);
    }
}
