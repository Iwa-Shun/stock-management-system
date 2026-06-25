'use client';

import { type FormEvent, useMemo, useState } from 'react';

import { applyStockInflow } from '@/domain/services/inventoryService';
import type { ValidationError } from '@/domain/validation/productValidation';
import { inventoryActions } from '@/state/inventoryActions';
import {
  selectInventorySnapshot,
  useInventoryStore,
} from '@/state/inventoryStore';
import { Button } from '@/ui/components/Button';
import { FormField } from '@/ui/components/FormField';

type StockInFormState = {
  productId: string;
  quantity: string;
  notes: string;
};

const initialFormState: StockInFormState = {
  productId: '',
  quantity: '',
  notes: '',
};

export function StockInView() {
  const { state, dispatch } = useInventoryStore();
  const [formState, setFormState] =
    useState<StockInFormState>(initialFormState);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [successMessage, setSuccessMessage] = useState<string>();
  const errorByField = useMemo(
    () => new Map(errors.map((error) => [error.field, error.message])),
    [errors],
  );

  function updateField<K extends keyof StockInFormState>(
    field: K,
    value: StockInFormState[K],
  ) {
    setFormState((current) => ({
      ...current,
      [field]: value,
    }));
    setSuccessMessage(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = applyStockInflow(selectInventorySnapshot(state), {
      productId: formState.productId,
      quantity: parseQuantity(formState.quantity),
      notes: formState.notes,
    });

    if (!result.ok) {
      setErrors(result.errors);
      setSuccessMessage(undefined);
      return;
    }

    dispatch(inventoryActions.stockInflowApplied(result.snapshot));
    setFormState({
      productId: formState.productId,
      quantity: '',
      notes: '',
    });
    setErrors([]);
    setSuccessMessage('入庫を記録しました');
  }

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">入庫処理</h1>
        <p className="text-sm text-slate-600">
          登録済み商品を選択し、正の整数数量で在庫を増やします。
        </p>
      </div>

      {successMessage ? (
        <p className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          {successMessage}
        </p>
      ) : null}

      <form
        aria-label="入庫フォーム"
        className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-2"
        onSubmit={handleSubmit}
      >
        <FormField
          label="商品"
          htmlFor="stock-in-product"
          required
          error={errorByField.get('productId')}
        >
          <select
            id="stock-in-product"
            value={formState.productId}
            onChange={(event) => updateField('productId', event.target.value)}
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">商品を選択してください</option>
            {state.products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.sku} / {product.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="数量"
          htmlFor="stock-in-quantity"
          required
          error={errorByField.get('quantity')}
        >
          <input
            id="stock-in-quantity"
            type="number"
            min="1"
            step="1"
            value={formState.quantity}
            onChange={(event) => updateField('quantity', event.target.value)}
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <div className="md:col-span-2">
          <FormField
            label="備考"
            htmlFor="stock-in-notes"
            error={errorByField.get('notes')}
          >
            <textarea
              id="stock-in-notes"
              value={formState.notes}
              onChange={(event) => updateField('notes', event.target.value)}
              className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </FormField>
        </div>

        <div className="md:col-span-2">
          <Button type="submit" disabled={state.products.length === 0}>
            入庫する
          </Button>
        </div>
      </form>
    </section>
  );
}

function parseQuantity(value: string): number {
  if (!value.trim()) {
    return Number.NaN;
  }

  return Number(value);
}
