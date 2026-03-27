import React from 'react';

function Dashboard({ role, products, bills, revenue, onNavigate }) {
  const formatDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };
  const currentDate = formatDate(new Date());
  const recentOrders = [...bills].slice(-5).reverse();
  const featureCards = [
    {
      title: 'Role-Based Access',
      text: 'Admin can manage dashboard and products, while Staff can quickly create bills.',
      icon: '🔐',
    },
    {
      title: 'Smart Billing',
      text: 'Create invoices with product selection, quantity checks, and auto total calculation.',
      icon: '🧾',
    },
    {
      title: 'Stock Tracking',
      text: 'Available stock updates while adding/removing items from the current bill.',
      icon: '📦',
    },
    {
      title: 'Performance Summary',
      text: 'Track product count, stock quantity, bills generated, and total revenue.',
      icon: '📊',
    },
  ];

  const totalStockQuantity = products.reduce(
    (sum, product) => sum + Number(product.availableQuantity),
    0
  );

  const lowStockItems = products.filter(p => p.availableQuantity <= 10);

  const cards = [
    { title: 'Total Products Available', value: products.length, icon: '📦' },
    { title: 'Total Stock Quantity', value: totalStockQuantity, icon: '🧮' },
    { title: 'Total Bills Generated', value: bills.length, icon: '🧾' },
    { title: 'Total Revenue', value: `₹${Number(revenue).toFixed(2)}`, icon: '💰' },
  ];

  return (
    <div className="page-wrapper">
      <h2 className="page-title">Dashboard</h2>

      <div className="card shadow-sm mb-4 hover-lift">
        <div className="card-body">
          <h3 className="fw-bold mb-3">Welcome to BillNow</h3>
          <p className="mb-2 text-dark">
            BillNow an Efficient Billing System.
          </p>
          <p className="mb-2">
            <strong>Logged-in Role:</strong> {role}
          </p>
          <p className="mb-0">
            <strong>Current Date:</strong> {currentDate}
          </p>
        </div>
      </div>

      {lowStockItems.length > 0 && (
        <div className="card shadow-sm mb-4 border-danger border-2">
          <div className="card-body">
            <h5 className="section-title text-danger mb-3">⚠️ Low Stock Alerts ({lowStockItems.length})</h5>
            <div className="table-responsive">
              <table className="table table-sm table-striped mb-0">
                <thead>
                  <tr>
                    <th>Serial No</th>
                    <th>Product Name</th>
                    <th>Available Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map(item => (
                    <tr key={item.id}>
                      <td className="fw-semibold">{item.serialNumber}</td>
                      <td>{item.productName}</td>
                      <td className="text-danger fw-bold">{item.availableQuantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <small className="text-muted mt-2 d-block">These products have 10 or fewer items in stock. Please restock soon.</small>
          </div>
        </div>
      )}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="section-title text-brand mb-3">BillNow Features</h5>
          <div className="row g-3">
            {featureCards.map((feature) => (
              <div className="col-md-6" key={feature.title}>
                <div className="card shadow-sm h-100 hover-lift border-top-brand">
                  <div className="card-body">
                    <h6 className="mb-2 fw-bold">
                      <span className="me-2">{feature.icon}</span>
                      {feature.title}
                    </h6>
                    <p className="mb-0 text-muted">{feature.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="section-title mb-0">Recent Orders</h5>
            <span className="badge badge-brand rounded-pill px-3 py-2">
              Showing: {recentOrders.length}
            </span>
          </div>

          <div className="table-responsive">
            <table className="table table-striped table-hover table-bordered align-middle mb-0">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th className="text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted">
                      No previous orders available.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.invoiceNumber}</td>
                      <td>{order.billingDate}</td>
                      <td>{order.customerDetails?.customerName || 'Walk-in Customer'}</td>
                      <td>{order.totalItemsCount}</td>
                      <td className="text-end fw-semibold">₹{Number(order.grandTotal).toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card shadow-sm h-100 hover-lift">
            <div className="card-body d-flex flex-column">
              <h5 className="section-title mb-2">Create Bill</h5>
              <p className="text-muted mb-4">Create invoices quickly with product-wise billing.</p>
              <button
                type="button"
                className="btn btn-brand mt-auto"
                onClick={() => onNavigate('Billing')}
              >
                Go to Billing
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card shadow-sm h-100 hover-lift">
            <div className="card-body d-flex flex-column">
              <h5 className="section-title mb-2">Manage Products</h5>
              <p className="text-muted mb-4">Add, review, and maintain product stock and pricing.</p>

              {role === 'Admin' ? (
                <button
                  type="button"
                  className="btn btn-outline-dark mt-auto"
                  onClick={() => onNavigate('Products')}
                >
                  View Products
                </button>
              ) : (
                <button type="button" className="btn btn-outline-dark mt-auto" disabled>
                  Admin Access Required
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-1">
        {cards.map((card) => (
          <div className="col-md-6 col-xl-3" key={card.title}>
            <div className="card shadow-sm h-100 border-top-brand hover-lift">
              <div className="card-body dashboard-card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h6 className="text-muted mb-0 dashboard-card-title">{card.title}</h6>
                  <span className="text-brand fs-5">{card.icon}</span>
                </div>
                <h4 className="mb-0 stats-value">{card.value}</h4>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
