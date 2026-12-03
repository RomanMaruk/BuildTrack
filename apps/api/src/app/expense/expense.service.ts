import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CurrencyCode } from '@build-track/types';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { Expense } from './entities/expense.entity';
import { CategoryService } from '../category/category.service';
import { SupplierService } from '../supplier/supplier.service';
import { ExchangeRateService } from '../exchange-rate/exchange-rate.service';

@Injectable()
export class ExpenseService {
  constructor(
    @InjectRepository(Expense) private readonly expenseRepository: Repository<Expense>,
    private readonly categoryService: CategoryService,
    private readonly supplierService: SupplierService,
    private readonly exchangeRateService: ExchangeRateService,
  ) { }

  async create(projectId: string, createdById: string, dto: CreateExpenseDto) {
    const expenseDate = new Date(dto.date);
    const { supplierId: supplierInput, ...expenseData } = dto;
    let supplierId: string | null = null;

    await this.categoryService.findOne(dto.categoryId, createdById);

    if (supplierInput) {
      if (isUUID(supplierInput)) {
        supplierId = (await this.supplierService.findOne(supplierInput, projectId)).id;
      } else {
        supplierId = (await this.supplierService.create(projectId, { name: supplierInput })).id;
      }
    }

    const totalOriginal = Number(dto.quantity) * Number(dto.unitPrice);

    const { totalUsd, totalUah } = this.getTotalUahUsd(dto.currency, totalOriginal, dto.exchangeRate ?? 0)

    return this.expenseRepository.save(
      this.expenseRepository.create({
        projectId,
        createdById,
        ...expenseData,
        supplierId,
        date: expenseDate,
        currency: dto.currency as CurrencyCode,
        exchangeRate: dto.exchangeRate,
        totalOriginal,
        totalUah,
        totalUsd,
      }),
    );
  }

  async findAllForProject(
    projectId: string,
    filters?: { categoryId?: string; supplierId?: string; dateFrom?: Date; dateTo?: Date },
  ) {
    let query = this.expenseRepository
      .createQueryBuilder('expense')
      .where('expense.projectId = :projectId', { projectId });

    if (filters?.categoryId) {
      query = query.andWhere('expense.categoryId = :categoryId', { categoryId: filters.categoryId });
    }

    if (filters?.supplierId) {
      query = query.andWhere('expense.supplierId = :supplierId', { supplierId: filters.supplierId });
    }

    if (filters?.dateFrom) {
      query = query.andWhere('expense.date >= :dateFrom', { dateFrom: filters.dateFrom });
    }

    if (filters?.dateTo) {
      query = query.andWhere('expense.date <= :dateTo', { dateTo: filters.dateTo });
    }

    return query.orderBy('expense.date', 'DESC').getMany();
  }

  async findOne(id: string, projectId: string) {
    const expense = await this.expenseRepository.findOne({ where: { id } });

    if (!expense || expense.projectId !== projectId) {
      throw new NotFoundException(`Expense with id ${id} not found`);
    }

    return expense;
  }

  async update(id: string, projectId: string, createdById: string, dto: UpdateExpenseDto) {
    const expense = await this.findOne(id, projectId);

    if (expense.createdById !== createdById) {
      throw new ForbiddenException('Only the author or an owner/admin can edit this expense');
    }

    if (dto.projectId || dto.createdById) {
      throw new ForbiddenException('Cannot change projectId or createdById');
    }

    // if (dto.categoryId) {
    //   await this.categoryService.findOne(dto.categoryId, expense.createdById);
    // }

    // if (dto.supplierId) {
    //   await this.supplierService.findOne(dto.supplierId, projectId);
    // }

    let updateData: any = { ...dto };

    if (dto.date || dto.quantity || dto.unitPrice || dto.currency || dto.exchangeRate) {
      const quantity = dto.quantity ?? expense.quantity;
      const unitPrice = dto.unitPrice ?? expense.unitPrice;
      const currency = (dto.currency as CurrencyCode) ?? expense.currency;
      const exchangeRate = dto.exchangeRate ?? expense.exchangeRate;

      const totalOriginal = Number(quantity) * Number(unitPrice);

      const { totalUsd, totalUah } = this.getTotalUahUsd(currency, totalOriginal, exchangeRate)

      updateData = {
        ...updateData,
        totalOriginal,
        totalUah,
        totalUsd,
        exchangeRate,
      };
    }

    await this.expenseRepository.update(id, updateData);
    return this.findOne(id, projectId);
  }

  async remove(id: string, projectId: string) {
    const expense = await this.findOne(id, projectId);
    await this.expenseRepository.remove(expense);
    return expense;
  }

  private getTotalUahUsd(currency: CurrencyCode, totalOriginal: number, exchangeRate: number) {
    let totalUah: number;
    let totalUsd: number;

    if (currency === CurrencyCode.USD) {
      totalUsd = totalOriginal;
      // const usdToUahRate = await this.exchangeRateService.findRateForDate(CurrencyCode.USD, expenseDate);
      // totalUah = totalUsd * Number(usdToUahRate.rate);
      totalUah = totalUsd * Number(exchangeRate);
    } else if (currency === CurrencyCode.UAH) {
      totalUah = totalOriginal;
      totalUsd = totalUah / Number(exchangeRate);
    } else {
      totalUsd = totalOriginal * exchangeRate;
      totalUah = totalUsd * Number(exchangeRate);
    }

    return { totalUah, totalUsd }
  }
}
