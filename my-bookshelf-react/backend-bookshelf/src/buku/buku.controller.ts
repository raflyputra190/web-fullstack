
import { BukuService } from './buku.service';
import { CreateBukuDto } from './dto/create-buku.dto';
import { UpdateBukuDto } from './dto/update-buku.dto';
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';  

@Controller('buku')
@UseGuards(JwtAuthGuard)
export class BukuController {
  constructor(private readonly bukuService: BukuService) {}

  
  @Post()
  create(@Body() createBukuDto: CreateBukuDto) {
    return this.bukuService.create(createBukuDto);
  }

  @Get()
  findAll() {
    return this.bukuService.findAll();
  }
  
  @Get('stats')
  getStats() {
    return this.bukuService.getStats();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bukuService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBukuDto: UpdateBukuDto) {
    return this.bukuService.update(id, updateBukuDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bukuService.remove(id);
  }
}
