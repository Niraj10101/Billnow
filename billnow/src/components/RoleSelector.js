import React from 'react';

function RoleSelector({ onSelectRole }) {
  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="card shadow-sm p-4" style={{ maxWidth: '450px', width: '100%' }}>
        <h3 className="mb-2 text-center fw-bold">BillNow</h3>
        <p className="text-muted text-center mb-4">Select role to continue</p>

        <div className="d-grid gap-3">
          <button
            type="button"
            className="btn btn-brand py-2"
            onClick={() => onSelectRole('Admin')}
          >
            Login as Admin
          </button>
          <button
            type="button"
            className="btn btn-outline-dark py-2"
            onClick={() => onSelectRole('Staff')}
          >
            Login as Staff
          </button>
        </div>
      </div>
    </div>
  );
}

export default RoleSelector;
