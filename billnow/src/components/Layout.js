import React from 'react';
import Sidebar from './Sidebar';

function Layout({ role, userName, activePage, onNavigate, onLogout, children }) {
  return (
    <div className="app-layout">
      <Sidebar
        role={role}
        userName={userName}
        activePage={activePage}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />
      <main className="content-area">
        <div className="container-fluid p-3 p-md-4">{children}</div>
      </main>
    </div>
  );
}

export default Layout;
