import React from 'react';

function Sidebar({ role, userName, activePage, onNavigate, onLogout }) {
  const adminPages = ['Dashboard', 'Products', 'Billing', 'Bills', 'Reports'];
  const staffPages = ['Dashboard', 'Billing', 'Bills'];
  const pageIcons = {
    Dashboard: '📊',
    Products: '📦',
    Billing: '🧾',
    Bills: '📜',
    Reports: '📈',
  };

  const pages = role === 'Admin' ? adminPages : staffPages;

  return (
    <aside className="sidebar">
      <div className="mb-4 pb-3 border-bottom border-secondary-subtle">
        <h4 className="mb-1 fw-bold text-white">BillNow</h4>
        <small className="text-light d-block">User: {userName}</small>
        <small className="text-light">Role: {role}</small>
      </div>

      <div className="d-flex flex-column gap-2">
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            className={`btn text-start sidebar-nav-btn py-2 px-3 ${
              activePage === page ? 'active' : ''
            }`}
            onClick={() => onNavigate(page)}
          >
            <span className="menu-icon me-2">{pageIcons[page]}</span>
            <span className="fw-semibold">{page}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-outline-light mt-4 w-100"
        onClick={onLogout}
      >
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;
