import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBukuDto } from './dto/create-buku.dto';
import { UpdateBukuDto } from './dto/update-buku.dto';
import { PrismaService } from '../prisma.service';

@Injectable()
export class BukuService {
  constructor(private prisma: PrismaService) {}

  async create(createBukuDto: CreateBukuDto) {
    return this.prisma.buku.create({
      data: {
        judul: createBukuDto.judul,
        penulis: createBukuDto.penulis,
        sudahDibaca: createBukuDto.sudahDibaca ?? false,
      },
    });
  }

  async findAll() {
    return this.prisma.buku.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: string) {
    const buku = await this.prisma.buku.findUnique({
      where: { id: Number(id) },
    });
    if (!buku) {
      throw new NotFoundException(`Buku dengan ID ${id} tidak ditemukan`);
    }
    return buku;
  }

  async update(id: string, updateBukuDto: UpdateBukuDto) {
    await this.findOne(id);
    return this.prisma.buku.update({
      where: { id: Number(id) },
      data: updateBukuDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.buku.delete({
      where: { id: Number(id) },
    });
  }

  async getStats() {
    const total = await this.prisma.buku.count();
    const sudahDibaca = await this.prisma.buku.count({
      where: { sudahDibaca: true },
    });
    const belumDibaca = await this.prisma.buku.count({
      where: { sudahDibaca: false },
    });

    return {
      total,
      sudahDibaca,
      belumDibaca,
    };
  }
}