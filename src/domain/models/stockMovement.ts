export type StockMovementType = 'inflow' | 'outflow';

export type StockMovement = {
  id: string;
  productId: string;
  skuSnapshot: string;
  productNameSnapshot: string;
  type: StockMovementType;
  quantity: number;
  resultingQuantity: number;
  notes?: string;
  occurredAt: string;
};
