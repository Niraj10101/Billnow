import React, { useState } from 'react';

function Products({ products, onAddProduct, onUpdateProduct, onDeleteProduct }) {
  const [editingProductId, setEditingProductId] = useState(null);
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [availableQuantity, setAvailableQuantity] = useState('');
  const [gstPercent, setGstPercent] = useState('');
  const [error, setError] = useState('');

  const handleEditClick = (product) => {
    setEditingProductId(product.id);
    setProductName(product.productName);
    setPrice(product.price);
    setAvailableQuantity(product.availableQuantity);
    setGstPercent(product.gstPercent || 0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setProductName('');
    setPrice('');
    setAvailableQuantity('');
    setGstPercent('');
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!productName.trim() || !price || !availableQuantity || !gstPercent) {
      setError('Please fill all product fields.');
      return;
    }

    if (Number(price) <= 0 || Number(availableQuantity) < 0 || Number(gstPercent) < 0) {
      setError('Price must be > 0. Quantity and GST must be >= 0.');
      return;
    }

    if (editingProductId) {
      // Find the existing product to retain its serialNumber
      const existing = products.find(p => p.id === editingProductId);
      onUpdateProduct({
        ...existing,
        productName: productName.trim(),
        price: Number(price),
        availableQuantity: Number(availableQuantity),
        gstPercent: Number(gstPercent),
      });
      setEditingProductId(null);
    } else {
      onAddProduct({
        productName: productName.trim(),
        price: Number(price),
        availableQuantity: Number(availableQuantity),
        gstPercent: Number(gstPercent),
      });
    }

    setProductName('');
    setPrice('');
    setAvailableQuantity('');
    setGstPercent('');
    setError('');
  };

  return (
    <div className="page-wrapper">
      <h2 className="page-title">Products Inventory</h2>

      <div className="card shadow-sm mb-4 border-top-brand">
        <div className="card-body">
          <h5 className="section-title text-brand mb-3">
            {editingProductId ? 'Update Product' : 'Add New Product'}
          </h5>
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label text-muted fw-semibold small">Product Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={productName}
                  onChange={(event) => setProductName(event.target.value)}
                  placeholder="Enter name"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label text-muted fw-semibold small">Price (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label text-muted fw-semibold small">Stock Quantity</label>
                <input
                  type="number"
                  className="form-control"
                  value={availableQuantity}
                  onChange={(event) => setAvailableQuantity(event.target.value)}
                  min="0"
                />
              </div>
              <div className="col-md-3">
                <label className="form-label text-muted fw-semibold small">GST %</label>
                <input
                  type="number"
                  className="form-control"
                  value={gstPercent}
                  onChange={(event) => setGstPercent(event.target.value)}
                  min="0"
                  max="100"
                />
              </div>
            </div>

            {error && <p className="text-danger mt-3 mb-0 fw-semibold">{error}</p>}

            <div className="mt-4 gap-2 d-flex">
              <button type="submit" className="btn btn-brand px-4">
                {editingProductId ? 'Save Changes' : 'Add Product'}
              </button>
              {editingProductId && (
                <button type="button" className="btn btn-outline-secondary px-4" onClick={handleCancelEdit}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
           <h5 className="section-title mb-3">Product List</h5>
          <div className="table-responsive">
            <table className="table table-striped table-hover table-bordered align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Serial No</th>
                  <th>Product Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>GST %</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">No products in inventory.</td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id}>
                      <td className="fw-semibold text-brand">{product.serialNumber}</td>
                      <td>{product.productName}</td>
                      <td>₹{Number(product.price).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${product.availableQuantity <= 10 ? 'bg-danger' : 'bg-success'}`}>
                          {product.availableQuantity}
                        </span>
                      </td>
                      <td>{product.gstPercent || 0}%</td>
                      <td className="text-center">
                        <div className="btn-group btn-group-sm">
                          <button type="button" className="btn btn-outline-primary" onClick={() => handleEditClick(product)}>
                            Edit
                          </button>
                          <button type="button" className="btn btn-outline-danger" onClick={() => onDeleteProduct(product.id)}>
                            Delete
                          </button>
                        </div>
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

export default Products;
