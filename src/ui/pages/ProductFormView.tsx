'use client';

import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';

import {
  PRODUCT_UNITS,
  type Product,
  type ProductInput,
} from '@/domain/models/product';
import { editProduct, registerProduct } from '@/domain/services/productService';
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
  mode: ProductFormMode | 'edit';
  productId?: string;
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

export function ProductFormView({ mode, productId }: ProductFormViewProps) {
  const { state, dispatch } = useInventoryStore();
  const [formState, setFormState] =
    useState<ProductFormState>(initialFormState);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [successMessage, setSuccessMessage] = useState<string>();
  const loadedProductIdRef = useRef<string>();
  const formTitle = mode === 'create' ? '商品登録' : '商品編集';
  const submitLabel = mode === 'create' ? '登録する' : '更新する';
  const editingProduct = state.products.find(
    (product) => product.id === productId,
  );
  const errorByField = useMemo(
    () => new Map(errors.map((error) => [error.field, error.message])),
    [errors],
  );

  useEffect(() => {
    if (mode !== 'edit' || !editingProduct) {
      return;
    }
    if (loadedProductIdRef.current === editingProduct.id) {
      return;
    }

    loadedProductIdRef.current = editingProduct.id;
    setFormState(toFormState(editingProduct));
    setErrors([]);
    setSuccessMessage(undefined);
  }, [editingProduct, mode]);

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

    const input = {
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
    };
    const snapshot = selectInventorySnapshot(state);
    const result =
      mode === 'create'
        ? registerProduct(snapshot, input)
        : editProduct(snapshot, productId ?? '', input);

    if (!result.ok) {
      setErrors(result.errors);
      setSuccessMessage(undefined);
      return;
    }

    dispatch(
      mode === 'create'
        ? inventoryActions.productRegistered(result.snapshot)
        : inventoryActions.productUpdated(result.snapshot),
    );
    if (mode === 'create') {
      setFormState(initialFormState);
    }
    setErrors([]);
    setSuccessMessage(
      mode === 'create' ? '商品を登録しました' : '商品を更新しました',
    );
  }

  if (mode === 'edit' && state.initialized && !editingProduct) {
    return (
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-slate-950">商品編集</h1>
        <p className="text-sm text-red-600">商品が見つかりません</p>
      </section>
    );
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
        aria-label={`${formTitle}フォーム`}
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
          <Button type="submit">{submitLabel}</Button>
        </div>
      </form>
    </section>
  );
}

function parseFormNumber(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value);
}

function toFormState(product: Product): ProductFormState {
  return {
    sku: product.sku,
    name: product.name,
    category: product.category,
    purchasePrice: String(product.purchasePrice),
    sellingPrice: String(product.sellingPrice),
    storageLocation: product.storageLocation,
    unit: product.unit,
    optimalStockQuantity: String(product.optimalStockQuantity),
    notes: product.notes ?? '',
    janCode: product.janCode ?? '',
  };
}
