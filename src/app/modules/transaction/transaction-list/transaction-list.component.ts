import { Component, OnInit } from '@angular/core';
import * as toastr from 'toastr';
import { TransactionService } from '../service/transaction.service';
import { IWallet } from '../../wallet/wallet.interface';
import { WalletService } from '../../wallet/services/wallet.service';
import {
  IFindTransactionOptions,
  ITransaction,
} from '../transaction.interface';
import { CategoryService } from '../../category/services/category.service';
import { ICategory } from '../../category/category.interface';

type ITransactionChecked = ITransaction & { checked: boolean };

@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.scss'],
})
export class TransactionListComponent implements OnInit {
  months = [
    { id: '01', value: 'JANEIRO' },
    { id: '02', value: 'FEVEREIRO' },
    { id: '03', value: 'MARÇO' },
    { id: '04', value: 'ABRIL' },
    { id: '05', value: 'MAIO' },
    { id: '06', value: 'JUNHO' }, 
    { id: '07', value: 'JULHO' },
    { id: '08', value: 'AGOSTO' },
    { id: '09', value: 'SETEMBRO' },
    { id: '10', value: 'OUTUBRO' },
    { id: '11', value: 'NOVEMBRO' },
    { id: '12', value: 'DEZEMBRO' },
  ];
  month = {
    id: '00',
    value: 'JANEIRO',
  };
  years = Array.from({ length: 10 }, (_, i) => (new Date().getFullYear() - i).toString());
  year: string = new Date().getFullYear().toString();
  transactions: ITransactionChecked[] = [];
  categories: ICategory[] = [];
  category: string = '-1';
  wallets: IWallet[] = [];
  wallet: string = '-1';
  transactionsChecks = [];

  balanceTotalInput = 0;
  balanceUnpaidInput = 0;
  balancePaidInput = 0;

  balanceTotalOutput = 0;
  balanceUnpaidOutput = 0;
  balancePaidOutput = 0;

  showCalcChecked = false;
  calc = 0;

  get totalResult() {
    return this.balanceTotalInput - this.balanceTotalOutput;
  }

  get paidResult() {
    return this.balancePaidInput - this.balancePaidOutput;
  }

  get unpaidResult() {
    return this.balanceUnpaidInput - this.balanceUnpaidOutput;
  }

  constructor(
    private readonly transactionService: TransactionService,
    private readonly walletsServices: WalletService,
    private readonly categoriesService: CategoryService
  ) {}

  ngOnInit() {
    const currentDay = new Date();
    const m = currentDay.getMonth() + 1;
    this.setMonth(String(m).padStart(2, '0'));
    this.findWallets();
    this.findCategories();
    this.findTransactions();
  }

  handleCheckbox(e: any, item: ITransactionChecked) {
    if (this.transactions.some((e) => e.checked === true)) {
      this.showCalcChecked = true;
      this.calc = this.transactions
        .filter((t) => t.checked === true)
        .reduce((acc, i) => this.getSignedAmount(i) + acc, 0);
    } else {
      this.showCalcChecked = false;
    }
  }

  onChangeMonth(value: any) {
    const m = value.target.value;
    this.setMonth(m);
    this.findTransactions();
  }

  onChangeYear() {
    this.findTransactions();
  }

  onChangeWallet() {
    this.findTransactions();
  }

  onChangeCategory() {
    this.findTransactions();
  }

  private isInputType(type: string) {
    const normalized = (type || '').trim().toLowerCase();
    return normalized === 'input' || normalized === 'entrada';
  }

  isInputTransaction(item: ITransaction) {
    return this.isInputType(item.transaction_type as string);
  }

  getSignedAmount(item: ITransaction) {
    return this.isInputTransaction(item) ? item.amount : -item.amount;
  }

  setMonth(m: string) {
    const mFounded = this.months.find((i) => i.id === m);
    if (mFounded) {
      this.month = mFounded;
    }
  }

  findWallets() {
    this.walletsServices.getAll().subscribe({
      next: (data) => {
        this.wallets = data;
      },
      error: (err) => {
        toastr.error('Falha ao carregar carteiras');
      },
    });
  }

  findCategories() {
    this.categoriesService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (err) => {
        toastr.error('Falha ao carregar categorias');
      },
    });
  }

  findTransactions() {
    const params = {
      pageNumber: 1,
      pageSize: 100,
      categoryId: parseInt(this.category) || -1,
      walletId: parseInt(this.wallet) || -1,
      month: String(this.month.id),
      year: this.year,
    } as IFindTransactionOptions;

    this.transactionService.getAll(params).subscribe({
      next: (data) => {
        if (data) {
          this.transactions = data.items.map((t) => ({
            ...t,
            checked: false,
          }));
          this.setStats();
        }
      },
      error: (err) => {
        toastr.error('Falha ao buscar transacoes. Recarregue e tente novamente.');
      },
    });
  }

  setStats() {
    this.balanceTotalInput = 0;
    this.balanceTotalOutput = 0;
    this.balancePaidInput = 0;
    this.balancePaidOutput = 0;
    this.balanceUnpaidInput = 0;
    this.balanceUnpaidOutput = 0;

    const stats = this.transactions.reduce(
      (acc, item) => {
        if (this.isInputTransaction(item)) {
          acc['blcTotalInput'] += item.amount;
          if (item.paid) {
            acc.blcPaidInput += item.amount;
          } else {
            acc.blcUnpaidInput += item.amount;
          }
        } else {
          acc['blcTotalOutput'] += item.amount;
          if (item.paid) {
            acc.blcPaidOutput += item.amount;
          } else {
            acc.blcUnpaidOuput += item.amount;
          }
        }

        return acc;
      },
      {
        blcTotalInput: 0,
        blcTotalOutput: 0,
        blcPaidInput: 0,
        blcPaidOutput: 0,
        blcUnpaidInput: 0,
        blcUnpaidOuput: 0,
      }
    );

    this.balanceTotalInput = stats.blcTotalInput;
    this.balanceTotalOutput = stats.blcTotalOutput;
    this.balancePaidInput = stats.blcPaidInput;
    this.balancePaidOutput = stats.blcPaidOutput;
    this.balanceUnpaidInput = stats.blcUnpaidInput;
    this.balanceUnpaidOutput = stats.blcUnpaidOuput;
  }

  handleDeleteTransaction(event: any, id: string) {
    this.transactionService.delete(id).subscribe({
      next: () => {
        toastr.success('Transacao removida com sucesso');
        this.findTransactions();
      },
      error: () => {
        toastr.error('Falha ao remover transacao');
      },
    });
  }
}
