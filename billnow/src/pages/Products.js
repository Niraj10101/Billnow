import React, { useState } from 'react';

function Products({ products, onAddProduct, onDeleteProduct }) {
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [availableQuantity, setAvailableQuantity] = useState('');
  const [error, setError] = useState('');

  const handleAddProduct = (event) => {
    event.preventDefault();

    if (!productName.trim() || !price || !availableQuantity) {
      setError('Please fill all product fields.');
      return;
    }

    if (Number(price) <= 0 || Number(availableQuantity) <= 0) {
      setError('Price and quantity should be greater than 0.');
      return;
    }

    onAddProduct({
      productName: productName.trim(),
      price: Number(price),
      availableQuantity: Number(availableQuantity),
    });

    setProductName('');
    setPrice('');
    setAvailableQuantity('');
    setError('');
  };

  return (
    <div className="page-wrapper">
      <h2 className="page-title">Products</h2>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="section-title text-brand mb-3">Add New Product</h5>
          <form onSubmit={handleAddProduct}>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Product Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={productName}
                  onChange={(event) => setProductName(event.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Price</label>
                <input
                  type="number"
                  className="form-control"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  min="0"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Available Quantity</label>
                <input
                  type="number"
                  className="form-control"
                  value={availableQuantity}
                  onChange={(event) => setAvailableQuantity(event.target.value)}
                  min="0"
                />
              </div>
            </div>

            {error && <p className="text-danger mt-3 mb-0">{error}</p>}

            <button type="submit" className="btn btn-brand mt-3 px-4">
              Add Product
            </button>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="section-title mb-0">Product List</h5>
            <span className="badge badge-brand rounded-pill px-3 py-2">
              Total Products: {products.length}
            </span>
          </div>

          <div className="table-responsive">
            <table className="table table-striped table-hover table-bordered align-middle mb-0">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Product Name</th>
                  <th>Price</th>
                  <th>Available Quantity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center">
                      No products added yet.
                    </td>
                  </tr>
                ) : (
                  products.map((product, index) => (
                    <tr key={product.id}>
                      <td>{index + 1}</td>
                      <td>{product.productName}</td>
                      <td>₹{Number(product.price).toFixed(2)}</td>
                      <td>{product.availableQuantity}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm px-3"
                          onClick={() => onDeleteProduct(product.id)}
                        >
                          Delete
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
    </div>
  );
}

export default Products;
