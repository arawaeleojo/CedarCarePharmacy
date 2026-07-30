/**
 * components/sidebar.js
 * 
 * Navigation Configuration Array
 */
const sidebarConfig = [
    { id: 'dashboard', title: 'Dashboard', icon: 'fas fa-home', path: 'dashboard.html', roles: ['*'] },
    { id: 'products', title: 'Products', icon: 'fas fa-pills', path: 'products.html', roles: ['*'] },
    { id: 'categories', title: 'Categories', icon: 'fas fa-tags', path: 'categories.html', roles: ['*'] },
    {
        id: 'inventory',
        title: 'Inventory',
        icon: 'fas fa-boxes',
        roles: ['*'],
        children: [
            { id: 'stock_levels', title: 'Stock Levels', icon: 'fas fa-cubes', path: 'stock_levels.html' },
            { id: 'shelf_locations', title: 'Shelf Locations', icon: 'fas fa-list-ol', path: 'shelf_locations.html' },
            { id: 'stock_transfers', title: 'Stock Transfers', icon: 'fas fa-exchange-alt', path: 'stock_transfers.html' },
            { id: 'expired_products', title: 'Expired Products', icon: 'fas fa-calendar-times', path: 'expired_products.html' },
            { id: 'damaged_products', title: 'Damaged Products', icon: 'fas fa-heart-broken', path: 'damaged_products.html' }
        ]
    },
    { id: 'suppliers', title: 'Suppliers', icon: 'fas fa-truck', path: 'suppliers.html', roles: ['*'] },
    { id: 'customers', title: 'Customers', icon: 'fas fa-users', path: 'customers.html', roles: ['*'] },
    { id: 'employees', title: 'Employees', icon: 'fas fa-user-md', path: 'employees.html', roles: ['*'] },
    { id: 'online_orders', title: 'Online Orders', icon: 'fas fa-shopping-bag', path: 'orders.html', badge: 12, roles: ['*'] },
    { id: 'payments', title: 'Payments', icon: 'fas fa-credit-card', path: 'payments.html', roles: ['*'] },
    {
        id: 'featured',
        title: 'Featured',
        icon: 'fas fa-star',
        roles: ['*'],
        children: [
            { id: 'feat_categories', title: 'Featured Categories', icon: 'fas fa-tags', path: 'featured_categories.html' },
            { id: 'feat_products', title: 'Featured Products', icon: 'fas fa-star-half-alt', path: 'featured_products.html' }
        ]
    },
    { id: 'promotions', title: 'Promotions', icon: 'fas fa-bullhorn', path: 'promotions.html', roles: ['*'] },
    {
        id: 'marketing',
        title: 'Marketing',
        icon: 'fas fa-envelope-open-text',
        roles: ['*'],
        children: [
            { id: 'email_campaigns', title: 'Email Campaigns', icon: 'fas fa-envelope', path: 'email_campaigns.html' },
            { id: 'email_templates', title: 'Email Templates', icon: 'fas fa-file-code', path: 'email_templates.html' },
            { id: 'campaign_history', title: 'Campaign History', icon: 'fas fa-history', path: 'campaign_history.html' }
        ]
    },
    { id: 'outreaches', title: 'Outreaches', icon: 'fas fa-hand-holding-heart', path: 'outreaches.html', roles: ['*'] },
    { id: 'reports', title: 'Reports & Analytics', icon: 'fas fa-chart-line', path: 'reports.html', roles: ['*'] },
    { id: 'settings', title: 'System Settings', icon: 'fas fa-cogs', path: 'settings.html', roles: ['*'] },
    { id: 'profile', title: 'My Profile', icon: 'fas fa-user-circle', path: 'profile.html', roles: ['*'] }
];

class SidebarComponent {
    constructor(containerId, activePageId = null) {
        this.container = document.getElementById(containerId);
        // Automatically detect active page if ID is not manually provided
        this.activePageId = activePageId || this.detectActivePage();
        this.overlay = null;
    }

    // Reads the URL to determine which nav item should be active
    detectActivePage() {
        let currentFile = window.location.pathname.split('/').pop();
        if (!currentFile || currentFile === '') currentFile = 'dashboard.html';

        for (const item of sidebarConfig) {
            if (item.path === currentFile) return item.id;
            if (item.children) {
                const childMatch = item.children.find(child => child.path === currentFile);
                if (childMatch) return childMatch.id;
            }
        }
        return 'dashboard';
    }

    render() {
        if (!this.container) return;

        let html = `
            <div class="sidebar-header">
                <a href="dashboard.html" class="sidebar-logo">
                    <img src="../assets/img/logo.png" alt="Cedar Care Logo" class="brand-logo">
                </a>
            </div>
            <nav class="sidebar-nav custom-scrollbar">
        `;

        sidebarConfig.forEach(item => {
            if (item.children) {
                // Check if any child is active to expand and highlight the parent
                const isChildActive = item.children.some(child => child.id === this.activePageId);
                const expandedClass = isChildActive ? 'expanded' : '';
                const parentActiveClass = isChildActive ? 'active' : '';

                html += `
                    <div class="nav-dropdown ${expandedClass}">
                        <button class="sidebar-nav-item dropdown-toggle-btn ${parentActiveClass}" onclick="this.parentElement.classList.toggle('expanded')">
                            <i class="${item.icon} nav-icon"></i> ${item.title}
                            <i class="fas fa-chevron-right dropdown-chevron"></i>
                        </button>
                        <div class="nav-submenu">
                            ${item.children.map(child => `
                                <a href="${child.path}" class="submenu-item ${this.activePageId === child.id ? 'active' : ''}">
                                    <i class="${child.icon} submenu-icon"></i> ${child.title}
                                </a>
                            `).join('')}
                        </div>
                    </div>
                `;
            } else {
                html += `
                    <a href="${item.path}" class="sidebar-nav-item ${this.activePageId === item.id ? 'active' : ''}">
                        <i class="${item.icon} nav-icon"></i> ${item.title}
                        ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
                    </a>
                `;
            }
        });

        html += `</nav>`;
        this.container.innerHTML = html;

        // Setup Logic
        this.setupMobileLogic();
        this.maintainScrollPosition();
    }

    maintainScrollPosition() {
        const navContainer = this.container.querySelector('.sidebar-nav');
        if (!navContainer) return;

        // Restore scroll position
        const savedScroll = sessionStorage.getItem('cedarCareSidebarScroll');
        if (savedScroll) {
            navContainer.scrollTop = parseInt(savedScroll, 10);
        }

        // Save scroll position on interaction
        navContainer.addEventListener('scroll', () => {
            sessionStorage.setItem('cedarCareSidebarScroll', navContainer.scrollTop);
        });
    }

    setupMobileLogic() {
        // 1. Create or find the overlay
        if (!document.getElementById('sidebar-overlay')) {
            this.overlay = document.createElement('div');
            this.overlay.id = 'sidebar-overlay';
            this.overlay.className = 'sidebar-overlay';
            document.body.appendChild(this.overlay);

            // Clicking the dark overlay closes the sidebar
            this.overlay.addEventListener('click', () => this.toggleMobileSidebar());
        } else {
            this.overlay = document.getElementById('sidebar-overlay');
        }

        // 2. Automatically bind the mobile menu button
        const mobileBtn = document.getElementById('mobileMenuBtn');
        if (mobileBtn) {
            // Clone to remove any pre-existing event listeners from HTML structure
            const newBtn = mobileBtn.cloneNode(true);
            mobileBtn.parentNode.replaceChild(newBtn, mobileBtn);

            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMobileSidebar();
            });
        }
    }

    toggleMobileSidebar() {
        if (this.container) {
            this.container.classList.toggle('mobile-open');
        }
        if (this.overlay) {
            this.overlay.classList.toggle('active');
        }
    }
}