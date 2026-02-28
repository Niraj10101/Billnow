import React, { useMemo, useState } from 'react';

function Billing({
  products,
  currentInvoice,
  customerDetails,
  setCustomerDetails,
  currentBillItems,
  onAddBillItem,
  onRemoveBillItem,
  onGenerateBill,
  onClearBill,
}) {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');

  const selectedProduct = useMemo(
    () => products.find((product) => String(product.id) === String(selectedProductId)),
    [products, selectedProductId]
  );

  // Derived summary values for current invoice
  const subtotal = currentBillItems.reduce((sum, item) => sum + item.total, 0);
  const totalItemsCount = currentBillItems.reduce((sum, item) => sum + item.quantity, 0);

  const invoiceNumber = `INV-${String(currentInvoice).padStart(4, '0')}`;
  const billingDate = new Date().toLocaleDateString();

  const handleAddToBill = () => {
    if (!selectedProductId || !quantity) {
      setError('Please select a product and enter quantity.');
      return;
    }

    const quantityNumber = Number(quantity);
    if (quantityNumber <= 0) {
      setError('Quantity should be greater than 0.');
      return;
    }

    const result = onAddBillItem(Number(selectedProductId), quantityNumber);

    if (result.success) {
      setQuantity('');
      setSelectedProductId('');
      setError('');
    } else {
      setError(result.message);
    }
  };

  const handleGenerateBill = () => {
    const result = onGenerateBill();
    if (!result.success) {
      setError(result.message);
      return;
    }

    setError('');
    setSelectedProductId('');
    setQuantity('');
  };

  return (
    <div className="page-wrapper">
      <h2 className="page-title">Billing</h2>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="section-title text-brand mb-3">Customer Details</h5>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Customer Name</label>
              <input
                type="text"
                className="form-control"
                value={customerDetails.customerName}
                onChange={(event) =>
                  setCustomerDetails((prev) => ({ ...prev, customerName: event.target.value }))
                }
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="form-control"
                value={customerDetails.phoneNumber}
                onChange={(event) =>
                  setCustomerDetails((prev) => ({ ...prev, phoneNumber: event.target.value }))
                }
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Billing Date</label>
              <input type="text" className="form-control" value={billingDate} readOnly />
            </div>
            <div className="col-md-2">
              <label className="form-label">Invoice Number</label>
              <input type="text" className="form-control" value={invoiceNumber} readOnly />
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="section-title text-brand mb-3">Product Selection</h5>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Select Product</label>
              <select
                className="form-select"
                value={selectedProductId}
                onChange={(event) => setSelectedProductId(event.target.value)}
              >
                <option value="">Choose a product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.productName} (Stock: {product.availableQuantity})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Price</label>
              <input
                type="text"
                className="form-control"
                value={selectedProduct ? `₹${Number(selectedProduct.price).toFixed(2)}` : ''}
                readOnly
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Quantity</label>
              <input
                type="number"
                className="form-control"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                min="0"
              />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button type="button" className="btn btn-brand w-100" onClick={handleAddToBill}>
                Add to Bill
              </button>
            </div>
          </div>
          {error && <p className="text-danger mt-3 mb-0">{error}</p>}
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="section-title mb-3">Billing Table</h5>
          <div className="table-responsive">
            <table className="table table-striped table-hover table-bordered align-middle mb-0">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Product Name</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>Remove</th>
                </tr>
              </thead>
              <tbody>
                {currentBillItems.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center">
                      No items added to bill.
                    </td>
                  </tr>
                ) : (
                  currentBillItems.map((item, index) => (
                    <tr key={item.lineId} className="bill-row-fade">
                      <td>{index + 1}</td>
                      <td>{item.productName}</td>
                      <td>{item.quantity}</td>
                      <td>₹{Number(item.price).toFixed(2)}</td>
                      <td>₹{Number(item.total).toFixed(2)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => onRemoveBillItem(item.lineId)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="section-title mb-3">Invoice Summary</h5>
          <div className="invoice-summary">
            <p className="mb-1">
              <strong>Subtotal:</strong> ₹{subtotal.toFixed(2)}
            </p>
            <p className="mb-1 grand-total">
              <strong>Grand Total:</strong> ₹{subtotal.toFixed(2)}
            </p>
            <p className="mb-3">
              <strong>Total Items Count:</strong> {totalItemsCount}
            </p>
          </div>

          <div className="d-flex gap-2 flex-wrap justify-content-end">
            <button type="button" className="btn btn-brand" onClick={handleGenerateBill}>
              Generate Bill
            </button>
            <button type="button" className="btn btn-danger" onClick={onClearBill}>
              Clear Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Billing;
