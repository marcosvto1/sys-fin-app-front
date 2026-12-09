import { IWallet } from './../../wallet/wallet.interface';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ICategory } from '../../category/category.interface';
import { CategoryService } from '../../category/services/category.service';
import { TransactionService } from '../service/transaction.service';
import * as toastr from 'toastr';
import { ActivatedRoute, Router } from '@angular/router';
import { distinct } from 'rxjs';
import { WalletService } from '../../wallet/services/wallet.service';

@Component({
  selector: 'app-transaction-form',
  templateUrl: './transaction-form.component.html',
  styleUrls: ['./transaction-form.component.scss'],
})
export class TransactionFormComponent {
  months = [
    { id: '01', value: 'JANEIRO' },
    { id: '02', value: 'FEVEREIRO' },
    { id: '03', value: 'MARCO' },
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
  form!: FormGroup;
  categories: ICategory[] = [];
  wallets: IWallet[] = [];
  transaction_id!: number;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    private walletService: WalletService,
    private transactionService: TransactionService,
    private actRoute: ActivatedRoute,
    private router: Router
  ) {
    this.transaction_id = parseInt(this.actRoute.snapshot.params['id']);
    if (this.transaction_id) {
      this.findTransaction();
    }
    this.findCategories();
    this.findWallets();
    this.buildForm();
  }

  showFieldError(fieldName: string) {
    const field = this.form.get(fieldName);
    return field?.invalid && (field.touched || field.dirty);
  }

  buildForm() {
    this.form = this.fb.group({
      description: this.fb.control('', [Validators.required]),
      amount: this.fb.control('', [Validators.required]),
      category_id: this.fb.control('', [Validators.required]),
      transaction_type: this.fb.control('output', [Validators.required]),
      transaction_at: this.fb.control(
        `${new Date().getFullYear()}-${(new Date().getMonth() + 1).toString().padStart(2, '0')}-01`,
        [Validators.required]
      ),
      wallet_id: this.fb.control('', [Validators.required]),
      paid: this.fb.control(false, [Validators.required]),
      month: this.fb.control(
        (new Date().getMonth() + 1).toString().padStart(2, '0'),
        [Validators.required]
      ),
    });

    this.form
      .get('category_id')
      ?.valueChanges.pipe(distinct())
      .subscribe((value) => this.form.get('category_id')?.setValue(+value));

    this.form
      .get('wallet_id')
      ?.valueChanges.pipe(distinct())
      .subscribe((value) => this.form.get('wallet_id')?.setValue(+value));

    this.form
      .get('month')
      ?.valueChanges.pipe(distinct())
      .subscribe((month) =>
        this.form
          .get('transaction_at')
          ?.setValue(`${new Date().getFullYear()}-${month}-01`)
      );
  }

  findCategories() {
    this.categoryService.getAll().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (err) => {},
    });
  }

  findWallets() {
    this.walletService.getAll().subscribe({
      next: (data) => {
        this.wallets = data;
      },
      error: (err) => {
        toastr.error('Falha ao carregar carteiras');
      },
    });
  }

  findTransaction() {
    this.transactionService.getOne(this.transaction_id).subscribe({
      next: (data) => {
        this.form.patchValue(data);

        console.log(data.transaction_at)

        const dt = new Date(data.transaction_at);

        this.form
          .get('month')
          ?.setValue(
              (dt.getMonth() + 1)
              .toString()
              .padStart(2, '0')
          );
      },
      error: (error) => {
        toastr.error('Falha ao buscar dados da transacao');
      },
    });
  }

  onSubmit() {
    const payload = { ...this.form.getRawValue() };
    delete payload.month;

    if (this.transaction_id) {
      this.transactionService
        .update(this.transaction_id, {
          ...this.form.getRawValue(),
        })
        .subscribe({
          next: (result) => {
            toastr.success('Transacao atualizada com sucesso');
            this.router.navigate(['/admin/transactions']);
          },
          error: (err) => {
            toastr.error('Falha ao atualizar transacao');
          },
        });
    } else {
      this.transactionService
        .create({
          ...this.form.getRawValue(),
        })
        .subscribe({
          next: (result) => {
            toastr.success('Transacao criada com sucesso');
            this.router.navigate(['/admin/transactions']);
          },
          error: (err) => {
            toastr.error('Falha ao criar transacao');
          },
        });
    }
  }
}
