'use client';

import { type FormEvent, useMemo, useState } from 'react';

import { PRODUCT_UNITS, type ProductInput } from '@/domain/models/product';
import { registerProduct } from '@/domain/services/productService';
import type { ValidationError } from '@/domain/validation/productValidation';
import { inventoryActions } from '@/state/inventoryActions';
import {
  selectInventorySnapshot,
  useInventoryStore,
} from '@/state/inventoryStore';
import { Button } from '@/ui/components/Button';
import { FormField } from '@/ui/components/FormField';

type ProductFormMode = 'create';

type ProductFormViewProps = {
  mode: ProductFormMode;
};

type ProductFormState = {
  sku: string;
  name: string;
  category: string;
  purchasePrice: string;
  sellingPrice: string;
  storageLocation: string;
  unit: ProductInput['unit'];
  optimalStockQuantity: string;
  notes: string;
  janCode: string;
};

const initialFormState: ProductFormState = {
  sku: '',
  name: '',
  category: '',
  purchasePrice: '',
  sellingPrice: '',
  storageLocation: '',
  unit: '個',
  optimalStockQuantity: '',
  notes: '',
  janCode: '',
};

export function ProductFormView({ mode }: ProductFormViewProps) {
  const { state, dispatch } = useInventoryStore();
  const [formState, setFormState] =
    useState<ProductFormState>(initialFormState);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [successMessage, setSuccessMessage] = useState<string>();
  const formTitle = mode === 'create' ? '商品登録' : '商品編集';
  const errorByField = useMemo(
    () => new Map(errors.map((error) => [error.field, error.message])),
    [errors],
  );

  function updateField<K extends keyof ProductFormState>(
    field: K,
    value: ProductFormState[K],
  ) {
    setFormState((current) => ({
      ...current,
      [field]: value,
    }));
    setSuccessMessage(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = registerProduct(selectInventorySnapshot(state), {
      sku: formState.sku,
      name: formState.name,
      category: formState.category,
      purchasePrice: parseFormNumber(formState.purchasePrice),
      sellingPrice: parseFormNumber(formState.sellingPrice),
      storageLocation: formState.storageLocation,
      unit: formState.unit,
      optimalStockQuantity: parseFormNumber(formState.optimalStockQuantity),
      notes: formState.notes,
      janCode: formState.janCode,
    });

    if (!result.ok) {
      setErrors(result.errors);
      setSuccessMessage(undefined);
      return;
    }

    dispatch(inventoryActions.productRegistered(result.snapshot));
    setFormState(initialFormState);
    setErrors([]);
    setSuccessMessage('商品を登録しました');
  }

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">{formTitle}</h1>
        <p className="text-sm text-slate-600">
          SKU、商品名、カテゴリ、価格、保管場所、在庫単位、適正在庫数を入力してください。
        </p>
      </div>

      {successMessage ? (
        <p className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          {successMessage}
        </p>
      ) : null}

      <form
        className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-2"
        onSubmit={handleSubmit}
      >
        <FormField
          label="SKU"
          htmlFor="product-sku"
          required
          error={errorByField.get('sku')}
        >
          <input
            id="product-sku"
            value={formState.sku}
            onChange={(event) => updateField('sku', event.target.value)}
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField
          label="商品名"
          htmlFor="product-name"
          required
          error={errorByField.get('name')}
        >
          <input
            id="product-name"
            value={formState.name}
            onChange={(event) => updateField('name', event.target.value)}
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField
          label="カテゴリ"
          htmlFor="product-category"
          required
          error={errorByField.get('category')}
        >
          <input
            id="product-category"
            value={formState.category}
            onChange={(event) => updateField('category', event.target.value)}
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField
          label="保管場所"
          htmlFor="product-storage-location"
          required
          error={errorByField.get('storageLocation')}
        >
          <input
            id="product-storage-location"
            value={formState.storageLocation}
            onChange={(event) =>
              updateField('storageLocation', event.target.value)
            }
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField
          label="仕入価格"
          htmlFor="product-purchase-price"
          required
          error={errorByField.get('purchasePrice')}
        >
          <input
            id="product-purchase-price"
            type="number"
            min="0"
            step="1"
            value={formState.purchasePrice}
            onChange={(event) =>
              updateField('purchasePrice', event.target.value)
            }
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField
          label="販売価格"
          htmlFor="product-selling-price"
          required
          error={errorByField.get('sellingPrice')}
        >
          <input
            id="product-selling-price"
            type="number"
            min="0"
            step="1"
            value={formState.sellingPrice}
            onChange={(event) =>
              updateField('sellingPrice', event.target.value)
            }
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField
          label="在庫単位"
          htmlFor="product-unit"
          required
          error={errorByField.get('unit')}
        >
          <select
            id="product-unit"
            value={formState.unit}
            onChange={(event) =>
              updateField('unit', event.target.value as ProductInput['unit'])
            }
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {PRODUCT_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="適正在庫数"
          htmlFor="product-optimal-stock-quantity"
          required
          error={errorByField.get('optimalStockQuantity')}
        >
          <input
            id="product-optimal-stock-quantity"
            type="number"
            min="0"
            step="1"
            value={formState.optimalStockQuantity}
            onChange={(event) =>
              updateField('optimalStockQuantity', event.target.value)
            }
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField label="備考" htmlFor="product-notes">
          <textarea
            id="product-notes"
            value={formState.notes}
            onChange={(event) => updateField('notes', event.target.value)}
            className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField label="JANコード" htmlFor="product-jan-code">
          <input
            id="product-jan-code"
            value={formState.janCode}
            onChange={(event) => updateField('janCode', event.target.value)}
            className="min-h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <div className="md:col-span-2">
          <Button type="submit">登録する</Button>
        </div>
      </form>
    </section>
  );
}

function parseFormNumber(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value);
}
