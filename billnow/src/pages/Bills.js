import React from 'react';

function Bills({ bills }) {
  const allBills = [...bills].reverse();

  return (
    <div className="page-wrapper">
      <h2 className="page-title">All Bills</h2>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="section-title mb-0">Generated Bills</h5>
            <span className="badge badge-brand rounded-pill px-3 py-2">Total: {allBills.length}</span>
          </div>

          <div className="table-responsive">
            <table className="table table-striped table-hover table-bordered align-middle mb-0">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Items</th>
                  <th className="text-end">Subtotal</th>
                  <th className="text-end">Grand Total</th>
                </tr>
              </thead>
              <tbody>
                {allBills.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">
                      No bills generated yet.
                    </td>
                  </tr>
                ) : (
                  allBills.map((bill) => (
                    <tr key={bill.id}>
                      <td>{bill.invoiceNumber}</td>
                      <td>{bill.billingDate}</td>
                      <td>{bill.customerDetails?.customerName || 'Walk-in Customer'}</td>
                      <td>{bill.customerDetails?.phoneNumber || '-'}</td>
                      <td>{bill.totalItemsCount}</td>
                      <td className="text-end">₹{Number(bill.subtotal).toFixed(2)}</td>
                      <td className="text-end fw-semibold text-brand">
                        ₹{Number(bill.grandTotal).toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Bills;
