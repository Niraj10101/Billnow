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

  const subtotalAmount = currentBillItems.reduce((sum, item) => sum + item.subtotal, 0);
  const totalCgst = currentBillItems.reduce((sum, item) => sum + item.cgst, 0);
  const totalSgst = currentBillItems.reduce((sum, item) => sum + item.sgst, 0);
  const grandTotal = currentBillItems.reduce((sum, item) => sum + item.total, 0);
  const totalItemsCount = currentBillItems.reduce((sum, item) => sum + item.quantity, 0);

  const invoiceNumber = `INV-${String(currentInvoice).padStart(4, '0')}`;
  
  const formatDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };
  const billingDate = formatDate(new Date());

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
      <h2 className="page-title">Billing & Invoicing</h2>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="section-title text-brand mb-3">Customer Details</h5>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Customer Name</label>
              <input
                type="text"
                className="form-control"
                value={customerDetails.customerName || ''}
                onChange={(event) =>
                  setCustomerDetails((prev) => ({ ...prev, customerName: event.target.value }))
                }
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="form-control"
                value={customerDetails.phoneNumber || ''}
                onChange={(event) =>
                  setCustomerDetails((prev) => ({ ...prev, phoneNumber: event.target.value }))
                }
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">State</label>
              <input
                type="text"
                className="form-control"
                value={customerDetails.state || ''}
                onChange={(event) =>
                  setCustomerDetails((prev) => ({ ...prev, state: event.target.value }))
                }
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-control"
                value={customerDetails.city || ''}
                onChange={(event) =>
                  setCustomerDetails((prev) => ({ ...prev, city: event.target.value }))
                }
              />
            </div>
          </div>
          <div className="row g-3 mt-1">
            <div className="col-md-6">
              <label className="form-label border-start border-brand border-4 ps-2 mb-1 text-muted small">Billing Date</label>
              <input type="text" className="form-control bg-light" value={billingDate} readOnly />
            </div>
            <div className="col-md-6">
              <label className="form-label border-start border-brand border-4 ps-2 mb-1 text-muted small">Invoice Number</label>
              <input type="text" className="form-control bg-light" value={invoiceNumber} readOnly />
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-4 border-top-brand">
        <div className="card-body">
          <h5 className="section-title text-brand mb-3">Product Selection</h5>
          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label fw-bold">Select Product</label>
              <select
                className="form-select border-brand"
                value={selectedProductId}
                onChange={(event) => setSelectedProductId(event.target.value)}
              >
                <option value="">Choose a product by Serial No...</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    [{product.serialNumber}] {product.productName} (Stock: {product.availableQuantity})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Price & GST</label>
              <input
                type="text"
                className="form-control bg-light"
                value={selectedProduct ? `₹${Number(selectedProduct.price).toFixed(2)} + ${selectedProduct.gstPercent || 0}% GST` : ''}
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
              <button type="button" className="btn btn-brand w-100 fw-bold" onClick={handleAddToBill}>
                Add to Bill
              </button>
            </div>
          </div>
          {error && <p className="text-danger mt-3 mb-0 fw-semibold">{error}</p>}
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="section-title mb-3">Invoice Details</h5>
          <div className="table-responsive">
            <table className="table table-striped table-hover table-bordered align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Sr No</th>
                  <th>Product Name</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                  <th>GST Amount</th>
                  <th>Net Total</th>
                  <th className="text-center">Remove</th>
                </tr>
              </thead>
              <tbody>
                {currentBillItems.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">
                      No items added to bill yet.
                    </td>
                  </tr>
                ) : (
                  currentBillItems.map((item, index) => (
                    <tr key={item.lineId} className="bill-row-fade">
                      <td>{index + 1}</td>
                      <td className="fw-semibold text-dark">{item.productName}</td>
                      <td>₹{Number(item.price).toFixed(2)}</td>
                      <td>{item.quantity}</td>
                      <td>₹{Number(item.subtotal).toFixed(2)}</td>
                      <td>₹{Number(item.gstAmount).toFixed(2)} <small className="text-muted d-block">(C: {item.cgst?.toFixed(2)}, S: {item.sgst?.toFixed(2)})</small></td>
                      <td className="fw-bold text-brand">₹{Number(item.total).toFixed(2)}</td>
                      <td className="text-center">
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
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

      <div className="card shadow-sm border-top-brand border-2">
        <div className="card-body">
          <h5 className="section-title mb-3">Bill Summary</h5>
          
          <div className="row">
            <div className="col-md-6">
              <p className="mb-2 text-muted"><strong>Items Count:</strong> {totalItemsCount}</p>
            </div>
            <div className="col-md-6">
              <div className="bg-light p-3 rounded">
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Subtotal (Without Tax):</span>
                  <span className="fw-semibold">₹{subtotalAmount.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Total CGST:</span>
                  <span className="fw-semibold">₹{totalCgst.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2 border-bottom pb-2">
                  <span className="text-muted">Total SGST:</span>
                  <span className="fw-semibold">₹{totalSgst.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mt-3 text-brand fs-4 fw-bold">
                  <span>Grand Total:</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap justify-content-end mt-4">
            <button type="button" className="btn btn-outline-danger px-4" onClick={onClearBill}>
              Clear Bill
            </button>
            <button type="button" className="btn btn-brand px-5 fw-bold" onClick={handleGenerateBill}>
              Finalize & Generate Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Billing;
