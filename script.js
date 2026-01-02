// DataVista - Main Application Script

// Global state
let currentRole = 'viewer';
let currentSection = 'dashboard';
let currentUser = null;

// Role-based navigation configuration
const roleNavigation = {
    'admin': [
        { section: 'main', title: 'Main', items: [
            { id: 'dashboard', icon: 'fa-home', label: 'Dashboard' },
            { id: 'analytics', icon: 'fa-chart-bar', label: 'Analytics' }
        ]},
        { section: 'governance', title: 'Governance', items: [
            { id: 'datasets', icon: 'fa-database', label: 'Data Catalog' },
            { id: 'lineage', icon: 'fa-project-diagram', label: 'Data Lineage' },
            { id: 'quality', icon: 'fa-check-circle', label: 'Data Quality' }
        ]},
        { section: 'admin', title: 'Administration', items: [
            { id: 'users', icon: 'fa-users', label: 'User Management' },
            { id: 'audit', icon: 'fa-history', label: 'Audit Log' },
            { id: 'settings', icon: 'fa-cog', label: 'Settings' }
        ]}
    ],
    'data-steward': [
        { section: 'main', title: 'Main', items: [
            { id: 'dashboard', icon: 'fa-home', label: 'Dashboard' }
        ]},
        { section: 'governance', title: 'Data Governance', items: [
            { id: 'register-dataset', icon: 'fa-plus-circle', label: 'Register Dataset' },
            { id: 'datasets', icon: 'fa-database', label: 'Data Catalog' },
            { id: 'lineage', icon: 'fa-project-diagram', label: 'Data Lineage' },
            { id: 'quality', icon: 'fa-check-circle', label: 'Quality Check' },
            { id: 'quality-rules', icon: 'fa-tasks', label: 'Quality Rules' }
        ]}
    ],
    'analyst': [
        { section: 'main', title: 'Main', items: [
            { id: 'dashboard', icon: 'fa-home', label: 'Dashboard' },
            { id: 'analytics', icon: 'fa-chart-bar', label: 'Analytics' }
        ]},
        { section: 'data', title: 'Data Access', items: [
            { id: 'datasets', icon: 'fa-database', label: 'Data Catalog' },
            { id: 'lineage', icon: 'fa-project-diagram', label: 'Data Lineage' },
            { id: 'quality', icon: 'fa-check-circle', label: 'Quality Reports' }
        ]}
    ],
    'viewer': [
        { section: 'main', title: 'Main', items: [
            { id: 'dashboard', icon: 'fa-home', label: 'Dashboard' }
        ]},
        { section: 'reports', title: 'Reports', items: [
            { id: 'datasets', icon: 'fa-database', label: 'Data Catalog' },
            { id: 'quality', icon: 'fa-check-circle', label: 'Quality Reports' }
        ]}
    ]
};

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Check for session
    const session = localStorage.getItem('datavista_session');
    if (!session) {
        window.location.href = 'index.html';
        return;
    }

    currentUser = JSON.parse(session);
    
    // Get role from URL or session
    const urlParams = new URLSearchParams(window.location.search);
    currentRole = urlParams.get('role') || currentUser.role || 'viewer';
    
    // Update user profile
    updateUserProfile();
    
    // Build navigation
    buildNavigation();
    
    // Load initial section
    const initialSection = urlParams.get('section') || 'dashboard';
    const datasetId = urlParams.get('datasetId');
    
    if (initialSection === 'lineage' && datasetId) {
        loadSection('lineage');
        setTimeout(() => showDatasetLineage(datasetId), 100);
    } else {
        loadSection(initialSection);
    }
    
    // Setup event listeners
    setupEventListeners();
}

function updateUserProfile() {
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');
    
    if (currentUser) {
        userAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
        userName.textContent = currentUser.name;
        userRole.textContent = formatRole(currentUser.role);
    }
}

function formatRole(role) {
    const roleNames = {
        'admin': 'Administrator',
        'data-steward': 'Data Steward',
        'analyst': 'Data Analyst',
        'viewer': 'Report Viewer'
    };
    return roleNames[role] || role;
}

function buildNavigation() {
    const nav = document.getElementById('sidebarNav');
    const navConfig = roleNavigation[currentRole] || roleNavigation['viewer'];
    
    nav.innerHTML = navConfig.map(section => `
        <div class="nav-section">
            <div class="nav-section-title">${section.title}</div>
            ${section.items.map(item => `
                <div class="nav-item ${item.id === currentSection ? 'active' : ''}" data-section="${item.id}">
                    <i class="fas ${item.icon}"></i>
                    <span>${item.label}</span>
                </div>
            `).join('')}
        </div>
    `).join('');
    
    // Add click handlers
    nav.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const section = item.dataset.section;
            loadSection(section);
            
            // Update active state
            nav.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

function setupEventListeners() {
    // Menu toggle
    document.getElementById('menuToggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('datavista_session');
        window.location.href = 'index.html';
    });
    
    // Modal close
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modalOverlay')) {
            closeModal();
        }
    });
    
    // Global search
    document.getElementById('globalSearch').addEventListener('input', (e) => {
        handleGlobalSearch(e.target.value);
    });
}

function loadSection(sectionId) {
    currentSection = sectionId;
    const content = document.getElementById('contentArea');
    
    // Update URL
    const url = new URL(window.location);
    url.searchParams.set('section', sectionId);
    window.history.replaceState({}, '', url);
    
    switch (sectionId) {
        case 'dashboard':
            content.innerHTML = getDashboardContent();
            break;
        case 'datasets':
            content.innerHTML = getDataCatalogContent();
            initializeDataCatalog();
            break;
        case 'register-dataset':
            content.innerHTML = getRegisterDatasetContent();
            initializeRegisterDataset();
            break;
        case 'lineage':
            content.innerHTML = getLineageContent();
            initializeLineage();
            break;
        case 'quality':
            content.innerHTML = getQualityContent();
            initializeQuality();
            break;
        case 'quality-rules':
            content.innerHTML = getQualityRulesContent();
            initializeQualityRules();
            break;
        case 'analytics':
            content.innerHTML = getAnalyticsContent();
            break;
        case 'users':
            content.innerHTML = getUserManagementContent();
            break;
        case 'audit':
            content.innerHTML = getAuditLogContent();
            break;
        case 'settings':
            content.innerHTML = getSettingsContent();
            break;
        default:
            content.innerHTML = getDashboardContent();
    }
}

// Dashboard Content
function getDashboardContent() {
    const datasets = DataStore.getDatasets();
    const qualityResults = DataStore.getQualityResults();
    const avgQuality = qualityResults.length > 0 
        ? Math.round(qualityResults.reduce((sum, r) => sum + r.overallScore, 0) / qualityResults.length)
        : 0;
    
    return `
        <div class="page-header">
            <h1>Welcome back, ${currentUser?.name || 'User'}!</h1>
            <p>Here's an overview of your data governance metrics</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon primary">
                    <i class="fas fa-database"></i>
                </div>
                <div class="stat-content">
                    <h3>${datasets.length}</h3>
                    <p>Total Datasets</p>
                    <span class="stat-change positive"><i class="fas fa-arrow-up"></i> 12% this month</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon success">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="stat-content">
                    <h3>${avgQuality}%</h3>
                    <p>Avg. Quality Score</p>
                    <span class="stat-change positive"><i class="fas fa-arrow-up"></i> 3% improvement</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon warning">
                    <i class="fas fa-project-diagram"></i>
                </div>
                <div class="stat-content">
                    <h3>${DataStore.getLineage().length}</h3>
                    <p>Lineage Mappings</p>
                    <span class="stat-change positive"><i class="fas fa-arrow-up"></i> 5 new</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon info">
                    <i class="fas fa-shield-alt"></i>
                </div>
                <div class="stat-content">
                    <h3>${DataStore.getQualityRules().length}</h3>
                    <p>Active Rules</p>
                    <span class="stat-change">No change</span>
                </div>
            </div>
        </div>
        
        ${currentRole === 'data-steward' ? `
        <div class="quick-actions">
            <div class="quick-action-card" onclick="loadSection('register-dataset')">
                <i class="fas fa-plus-circle"></i>
                <h4>Register Dataset</h4>
                <p>Add new dataset to catalog</p>
            </div>
            <div class="quick-action-card" onclick="loadSection('lineage')">
                <i class="fas fa-project-diagram"></i>
                <h4>View Lineage</h4>
                <p>Explore data lineage</p>
            </div>
            <div class="quick-action-card" onclick="loadSection('quality')">
                <i class="fas fa-check-circle"></i>
                <h4>Quality Check</h4>
                <p>Run quality validations</p>
            </div>
            <div class="quick-action-card" onclick="loadSection('quality-rules')">
                <i class="fas fa-tasks"></i>
                <h4>Quality Rules</h4>
                <p>Manage validation rules</p>
            </div>
        </div>
        ` : ''}
        
        <div class="grid-2">
            <div class="card">
                <div class="card-header">
                    <h3>Recent Datasets</h3>
                    <button class="btn btn-sm btn-secondary" onclick="loadSection('datasets')">View All</button>
                </div>
                <div class="card-body">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Domain</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${datasets.slice(0, 5).map(ds => `
                                <tr class="clickable-row" onclick="showDatasetLineage('${ds.id}')">
                                    <td>${ds.name}</td>
                                    <td>${ds.domain}</td>
                                    <td><span class="badge success">${ds.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div class="card">
                <div class="card-header">
                    <h3>Quality Overview</h3>
                    <button class="btn btn-sm btn-secondary" onclick="loadSection('quality')">View All</button>
                </div>
                <div class="card-body">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Dataset</th>
                                <th>Score</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${qualityResults.slice(0, 5).map(qr => `
                                <tr>
                                    <td>${qr.datasetName}</td>
                                    <td>
                                        <div class="quality-score">
                                            <div class="quality-score-circle ${qr.overallScore >= 90 ? 'high' : qr.overallScore >= 70 ? 'medium' : 'low'}">
                                                ${qr.overallScore}
                                            </div>
                                        </div>
                                    </td>
                                    <td><span class="badge ${qr.status === 'Passed' ? 'success' : qr.status === 'Warning' ? 'warning' : 'danger'}">${qr.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

// Data Catalog Content
function getDataCatalogContent() {
    const datasets = DataStore.getDatasets();
    
    return `
        <div class="page-header">
            <h1>Data Catalog</h1>
            <p>Browse and manage registered datasets</p>
        </div>
        
        <div class="card">
            <div class="card-header">
                <div class="search-bar" style="width: 300px;">
                    <i class="fas fa-search"></i>
                    <input type="text" placeholder="Search datasets..." id="catalogSearch">
                </div>
                ${currentRole === 'data-steward' || currentRole === 'admin' ? `
                <button class="btn btn-primary" onclick="loadSection('register-dataset')">
                    <i class="fas fa-plus"></i> Register Dataset
                </button>
                ` : ''}
            </div>
            <div class="card-body">
                <div class="dataset-grid" id="datasetGrid">
                    ${datasets.map(ds => `
                        <div class="dataset-card" onclick="showDatasetLineage('${ds.id}')">
                            <div class="dataset-card-header">
                                <div class="dataset-card-icon">
                                    <i class="fas fa-database"></i>
                                </div>
                                <span class="badge ${ds.status === 'Active' ? 'success' : 'warning'}">${ds.status}</span>
                            </div>
                            <h4>${ds.name}</h4>
                            <p>${ds.description || 'No description available'}</p>
                            <div class="dataset-card-meta">
                                <span><i class="fas fa-folder"></i> ${ds.domain}</span>
                                <span><i class="fas fa-user"></i> ${ds.owner}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

function initializeDataCatalog() {
    const searchInput = document.getElementById('catalogSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const datasets = DataStore.searchDatasets(query);
            renderDatasetGrid(datasets);
        });
    }
}

function renderDatasetGrid(datasets) {
    const grid = document.getElementById('datasetGrid');
    if (!grid) return;
    
    grid.innerHTML = datasets.map(ds => `
        <div class="dataset-card" onclick="showDatasetLineage('${ds.id}')">
            <div class="dataset-card-header">
                <div class="dataset-card-icon">
                    <i class="fas fa-database"></i>
                </div>
                <span class="badge ${ds.status === 'Active' ? 'success' : 'warning'}">${ds.status}</span>
            </div>
            <h4>${ds.name}</h4>
            <p>${ds.description || 'No description available'}</p>
            <div class="dataset-card-meta">
                <span><i class="fas fa-folder"></i> ${ds.domain}</span>
                <span><i class="fas fa-user"></i> ${ds.owner}</span>
            </div>
        </div>
    `).join('');
}

// Register Dataset Content
function getRegisterDatasetContent() {
    return `
        <div class="page-header">
            <h1>Register New Dataset</h1>
            <p>Add a new dataset to the data catalog</p>
        </div>
        
        <div class="card">
            <div class="card-body">
                <form id="registerDatasetForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="datasetName">Dataset Name *</label>
                            <input type="text" id="datasetName" required placeholder="Enter dataset name">
                        </div>
                        <div class="form-group">
                            <label for="datasetDomain">Domain *</label>
                            <select id="datasetDomain" required>
                                <option value="">Select domain</option>
                                <option value="Sales">Sales</option>
                                <option value="Finance">Finance</option>
                                <option value="HR">HR</option>
                                <option value="Operations">Operations</option>
                                <option value="Marketing">Marketing</option>
                                <option value="IT">IT</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="datasetDescription">Description</label>
                        <textarea id="datasetDescription" placeholder="Enter dataset description"></textarea>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="datasetOwner">Data Owner *</label>
                            <input type="text" id="datasetOwner" required placeholder="Enter owner name">
                        </div>
                        <div class="form-group">
                            <label for="datasetClassification">Classification *</label>
                            <select id="datasetClassification" required>
                                <option value="">Select classification</option>
                                <option value="Public">Public</option>
                                <option value="Internal">Internal</option>
                                <option value="Confidential">Confidential</option>
                                <option value="Restricted">Restricted</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="datasetFormat">Data Format *</label>
                            <select id="datasetFormat" required>
                                <option value="">Select format</option>
                                <option value="Structured">Structured</option>
                                <option value="Semi-structured">Semi-structured</option>
                                <option value="Unstructured">Unstructured</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="datasetSource">Source System *</label>
                            <input type="text" id="datasetSource" required placeholder="Enter source system">
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="datasetRefresh">Refresh Frequency</label>
                            <select id="datasetRefresh">
                                <option value="Real-time">Real-time</option>
                                <option value="Hourly">Hourly</option>
                                <option value="Daily">Daily</option>
                                <option value="Weekly">Weekly</option>
                                <option value="Monthly">Monthly</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="datasetRecordCount">Estimated Record Count</label>
                            <input type="number" id="datasetRecordCount" placeholder="Enter record count">
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 1rem; margin-top: 2rem;">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-project-diagram"></i> Create Lineage
                        </button>
                        <button type="button" class="btn btn-secondary" onclick="loadSection('datasets')">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
}

function initializeRegisterDataset() {
    const form = document.getElementById('registerDatasetForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const dataset = {
                name: document.getElementById('datasetName').value,
                description: document.getElementById('datasetDescription').value,
                domain: document.getElementById('datasetDomain').value,
                owner: document.getElementById('datasetOwner').value,
                classification: document.getElementById('datasetClassification').value,
                format: document.getElementById('datasetFormat').value,
                source: document.getElementById('datasetSource').value,
                refreshFrequency: document.getElementById('datasetRefresh').value,
                recordCount: parseInt(document.getElementById('datasetRecordCount').value) || 0
            };
            
            // Add dataset
            const newDataset = DataStore.addDataset(dataset);
            
            // Create lineage
            DataStore.createLineageForDataset(newDataset);
            
            // Create quality check
            DataStore.createQualityCheckForDataset(newDataset);
            
            // Add audit entry
            DataStore.addAuditEntry('Dataset Registered', `Dataset "${newDataset.name}" registered with lineage and quality check`, currentUser?.name);
            
            showToast('Dataset registered successfully with lineage!', 'success');
            
            // Redirect to lineage view with the new dataset
            setTimeout(() => {
                loadSection('lineage');
                setTimeout(() => showDatasetLineage(newDataset.id), 100);
            }, 500);
        });
    }
}

// Data Lineage Content
function getLineageContent() {
    const datasets = DataStore.getDatasets();
    
    return `
        <div class="page-header">
            <h1>Data Lineage</h1>
            <p>Visualize data flow from source to consumption</p>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>Search Dataset</h3>
            </div>
            <div class="card-body">
                <div class="lineage-search-container">
                    <div class="lineage-search-wrapper">
                        <div class="search-bar" style="width: 100%;">
                            <i class="fas fa-search"></i>
                            <input type="text" placeholder="Search for a dataset to view its lineage..." id="lineageSearch">
                        </div>
                        <div class="search-results" id="lineageSearchResults"></div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="card" style="margin-top: 1.5rem;">
            <div class="card-header">
                <h3 id="lineageTitle">Select a Dataset</h3>
            </div>
            <div class="card-body">
                <div class="lineage-container" id="lineageContainer">
                    <div class="empty-state">
                        <i class="fas fa-project-diagram"></i>
                        <h3>No Dataset Selected</h3>
                        <p>Search and select a dataset above to view its complete lineage graph</p>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="card" style="margin-top: 1.5rem;">
            <div class="card-header">
                <h3>All Registered Datasets</h3>
            </div>
            <div class="card-body">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Dataset Name</th>
                            <th>Domain</th>
                            <th>Owner</th>
                            <th>Has Lineage</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${datasets.map(ds => {
                            const hasLineage = DataStore.getLineageByDataset(ds.id) !== undefined;
                            return `
                                <tr>
                                    <td>${ds.name}</td>
                                    <td>${ds.domain}</td>
                                    <td>${ds.owner}</td>
                                    <td>
                                        <span class="badge ${hasLineage ? 'success' : 'warning'}">
                                            ${hasLineage ? 'Yes' : 'No'}
                                        </span>
                                    </td>
                                    <td>
                                        <button class="btn btn-sm btn-primary" onclick="showDatasetLineage('${ds.id}')">
                                            <i class="fas fa-eye"></i> View Lineage
                                        </button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function initializeLineage() {
    const searchInput = document.getElementById('lineageSearch');
    const searchResults = document.getElementById('lineageSearchResults');
    
    if (searchInput && searchResults) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            if (query.length < 2) {
                searchResults.classList.remove('active');
                return;
            }
            
            const datasets = DataStore.searchDatasets(query);
            if (datasets.length > 0) {
                searchResults.innerHTML = datasets.map(ds => `
                    <div class="search-result-item" onclick="showDatasetLineage('${ds.id}')">
                        <i class="fas fa-database"></i>
                        <span>${ds.name}</span>
                        <span class="badge info" style="margin-left: auto;">${ds.domain}</span>
                    </div>
                `).join('');
                searchResults.classList.add('active');
            } else {
                searchResults.innerHTML = `
                    <div class="search-result-item">
                        <i class="fas fa-search"></i>
                        <span>No datasets found</span>
                    </div>
                `;
                searchResults.classList.add('active');
            }
        });
        
        // Close search results on click outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.classList.remove('active');
            }
        });
    }
}

function showDatasetLineage(datasetId) {
    const dataset = DataStore.getDatasetById(datasetId);
    if (!dataset) {
        showToast('Dataset not found', 'error');
        return;
    }
    
    // Check if we're on the lineage page
    if (currentSection !== 'lineage') {
        loadSection('lineage');
        setTimeout(() => showDatasetLineage(datasetId), 100);
        return;
    }
    
    let lineage = DataStore.getLineageByDataset(datasetId);
    
    // If no lineage exists, create it
    if (!lineage) {
        lineage = DataStore.createLineageForDataset(dataset);
        showToast('Lineage created for dataset', 'success');
    }
    
    // Update title
    const title = document.getElementById('lineageTitle');
    if (title) {
        title.textContent = `Lineage: ${dataset.name}`;
    }
    
    // Clear search
    const searchInput = document.getElementById('lineageSearch');
    const searchResults = document.getElementById('lineageSearchResults');
    if (searchInput) searchInput.value = '';
    if (searchResults) searchResults.classList.remove('active');
    
    // Render lineage graph
    const container = document.getElementById('lineageContainer');
    if (container) {
        container.innerHTML = `
            <div class="lineage-graph">
                <!-- Upstream Sources -->
                <div class="lineage-column">
                    <div class="lineage-column-title">Upstream Sources</div>
                    ${lineage.upstream.map(src => `
                        <div class="lineage-node source">
                            <div class="lineage-node-icon"><i class="fas ${src.icon}"></i></div>
                            <div class="lineage-node-name">${src.name}</div>
                            <div class="lineage-node-type">${src.type}</div>
                        </div>
                    `).join('')}
                </div>
                
                <!-- Arrow -->
                <div class="lineage-connector">
                    <div class="lineage-arrow"></div>
                </div>
                
                <!-- Transformations -->
                <div class="lineage-column">
                    <div class="lineage-column-title">Transformations</div>
                    ${lineage.transformations.map(tr => `
                        <div class="lineage-node transform">
                            <div class="lineage-node-icon"><i class="fas ${tr.icon}"></i></div>
                            <div class="lineage-node-name">${tr.name}</div>
                            <div class="lineage-node-type">${tr.type}</div>
                        </div>
                    `).join('')}
                </div>
                
                <!-- Arrow -->
                <div class="lineage-connector">
                    <div class="lineage-arrow"></div>
                </div>
                
                <!-- Current Dataset -->
                <div class="lineage-column">
                    <div class="lineage-column-title">Dataset</div>
                    <div class="lineage-node current">
                        <div class="lineage-node-icon"><i class="fas fa-database"></i></div>
                        <div class="lineage-node-name">${dataset.name}</div>
                        <div class="lineage-node-type">${dataset.domain}</div>
                    </div>
                </div>
                
                <!-- Arrow -->
                <div class="lineage-connector">
                    <div class="lineage-arrow"></div>
                </div>
                
                <!-- Downstream Targets -->
                <div class="lineage-column">
                    <div class="lineage-column-title">Downstream Targets</div>
                    ${lineage.downstream.map(tgt => `
                        <div class="lineage-node target">
                            <div class="lineage-node-icon"><i class="fas ${tgt.icon}"></i></div>
                            <div class="lineage-node-name">${tgt.name}</div>
                            <div class="lineage-node-type">${tgt.type}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
}

// Quality Check Content
function getQualityContent() {
    const qualityResults = DataStore.getQualityResults();
    const datasets = DataStore.getDatasets();
    
    return `
        <div class="page-header">
            <h1>Data Quality</h1>
            <p>Monitor and manage data quality across your datasets</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon success">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="stat-content">
                    <h3>${qualityResults.filter(r => r.status === 'Passed').length}</h3>
                    <p>Passed Checks</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon warning">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="stat-content">
                    <h3>${qualityResults.filter(r => r.status === 'Warning').length}</h3>
                    <p>Warnings</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon danger">
                    <i class="fas fa-times-circle"></i>
                </div>
                <div class="stat-content">
                    <h3>${qualityResults.filter(r => r.status === 'Failed').length}</h3>
                    <p>Failed Checks</p>
                </div>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>Quality Results</h3>
                ${currentRole === 'data-steward' || currentRole === 'admin' ? `
                <button class="btn btn-primary" onclick="runQualityCheckModal()">
                    <i class="fas fa-play"></i> Run Quality Check
                </button>
                ` : ''}
            </div>
            <div class="card-body">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Dataset</th>
                            <th>Score</th>
                            <th>Status</th>
                            <th>Checks Passed</th>
                            <th>Last Run</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${qualityResults.map(qr => {
                            const passedChecks = qr.checks.filter(c => c.status === 'Passed').length;
                            return `
                                <tr>
                                    <td>${qr.datasetName}</td>
                                    <td>
                                        <div class="quality-score">
                                            <div class="quality-score-circle ${qr.overallScore >= 90 ? 'high' : qr.overallScore >= 70 ? 'medium' : 'low'}">
                                                ${qr.overallScore}
                                            </div>
                                        </div>
                                    </td>
                                    <td><span class="badge ${qr.status === 'Passed' ? 'success' : qr.status === 'Warning' ? 'warning' : 'danger'}">${qr.status}</span></td>
                                    <td>${passedChecks}/${qr.checks.length}</td>
                                    <td>${new Date(qr.executedAt).toLocaleDateString()}</td>
                                    <td>
                                        <button class="btn btn-sm btn-secondary" onclick="viewQualityDetails('${qr.id}')">
                                            <i class="fas fa-eye"></i> Details
                                        </button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function initializeQuality() {
    // Quality page initialization
}

function runQualityCheckModal() {
    const datasets = DataStore.getDatasets();
    
    openModal('Run Quality Check', `
        <form id="runQualityForm">
            <div class="form-group">
                <label for="qualityDataset">Select Dataset</label>
                <select id="qualityDataset" required>
                    <option value="">Select a dataset</option>
                    ${datasets.map(ds => `<option value="${ds.id}">${ds.name}</option>`).join('')}
                </select>
            </div>
        </form>
    `, `
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="executeQualityCheck()">
            <i class="fas fa-play"></i> Run Check
        </button>
    `);
}

function executeQualityCheck() {
    const datasetId = document.getElementById('qualityDataset').value;
    if (!datasetId) {
        showToast('Please select a dataset', 'error');
        return;
    }
    
    const dataset = DataStore.getDatasetById(datasetId);
    if (!dataset) {
        showToast('Dataset not found', 'error');
        return;
    }
    
    // Create quality check
    const result = DataStore.createQualityCheckForDataset(dataset);
    
    // Add audit entry
    DataStore.addAuditEntry('Quality Check Executed', `Quality check run on "${dataset.name}" - Score: ${result.overallScore}%`, currentUser?.name);
    
    closeModal();
    showToast(`Quality check completed - Score: ${result.overallScore}%`, result.status === 'Passed' ? 'success' : 'warning');
    
    // Refresh the page
    loadSection('quality');
}

function viewQualityDetails(resultId) {
    const results = DataStore.getQualityResults();
    const result = results.find(r => r.id === resultId);
    
    if (!result) {
        showToast('Result not found', 'error');
        return;
    }
    
    openModal(`Quality Details: ${result.datasetName}`, `
        <div style="margin-bottom: 1.5rem;">
            <div class="quality-score" style="justify-content: center;">
                <div class="quality-score-circle ${result.overallScore >= 90 ? 'high' : result.overallScore >= 70 ? 'medium' : 'low'}" style="width: 80px; height: 80px; font-size: 1.5rem;">
                    ${result.overallScore}%
                </div>
            </div>
        </div>
        
        <table class="data-table">
            <thead>
                <tr>
                    <th>Check</th>
                    <th>Status</th>
                    <th>Details</th>
                </tr>
            </thead>
            <tbody>
                ${result.checks.map(check => `
                    <tr>
                        <td>${check.name}</td>
                        <td><span class="badge ${check.status === 'Passed' ? 'success' : check.status === 'Warning' ? 'warning' : 'danger'}">${check.status}</span></td>
                        <td>${check.details}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `, `
        <button class="btn btn-secondary" onclick="closeModal()">Close</button>
    `);
}

// Quality Rules Content
function getQualityRulesContent() {
    const rules = DataStore.getQualityRules();
    
    return `
        <div class="page-header">
            <h1>Quality Rules</h1>
            <p>Define and manage data quality validation rules</p>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>Active Rules</h3>
                <button class="btn btn-primary" onclick="addQualityRuleModal()">
                    <i class="fas fa-plus"></i> Add Rule
                </button>
            </div>
            <div class="card-body">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Rule Name</th>
                            <th>Description</th>
                            <th>Type</th>
                            <th>Status</th>
                            <th>Created</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rules.map(rule => `
                            <tr>
                                <td>${rule.name}</td>
                                <td>${rule.description}</td>
                                <td><span class="badge info">${rule.type}</span></td>
                                <td><span class="badge ${rule.status === 'Active' ? 'success' : 'warning'}">${rule.status}</span></td>
                                <td>${new Date(rule.createdAt).toLocaleDateString()}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function initializeQualityRules() {
    // Quality rules initialization
}

function addQualityRuleModal() {
    openModal('Add Quality Rule', `
        <form id="addRuleForm">
            <div class="form-group">
                <label for="ruleName">Rule Name *</label>
                <input type="text" id="ruleName" required placeholder="Enter rule name">
            </div>
            <div class="form-group">
                <label for="ruleDescription">Description</label>
                <textarea id="ruleDescription" placeholder="Enter rule description"></textarea>
            </div>
            <div class="form-group">
                <label for="ruleType">Rule Type *</label>
                <select id="ruleType" required>
                    <option value="">Select type</option>
                    <option value="Validation">Validation</option>
                    <option value="Schema">Schema</option>
                    <option value="Uniqueness">Uniqueness</option>
                    <option value="Integrity">Integrity</option>
                    <option value="Format">Format</option>
                </select>
            </div>
        </form>
    `, `
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveQualityRule()">
            <i class="fas fa-save"></i> Save Rule
        </button>
    `);
}

function saveQualityRule() {
    const name = document.getElementById('ruleName').value;
    const description = document.getElementById('ruleDescription').value;
    const type = document.getElementById('ruleType').value;
    
    if (!name || !type) {
        showToast('Please fill in required fields', 'error');
        return;
    }
    
    const rule = DataStore.addQualityRule({ name, description, type });
    
    DataStore.addAuditEntry('Quality Rule Added', `Rule "${rule.name}" created`, currentUser?.name);
    
    closeModal();
    showToast('Quality rule added successfully', 'success');
    loadSection('quality-rules');
}

// Analytics Content
function getAnalyticsContent() {
    return `
        <div class="page-header">
            <h1>Analytics</h1>
            <p>Data governance analytics and insights</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon primary">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="stat-content">
                    <h3>89%</h3>
                    <p>Overall Data Health</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon success">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="stat-content">
                    <h3>2.3s</h3>
                    <p>Avg. Query Time</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon warning">
                    <i class="fas fa-users"></i>
                </div>
                <div class="stat-content">
                    <h3>1.2K</h3>
                    <p>Daily Active Users</p>
                </div>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>Data Quality Trends</h3>
            </div>
            <div class="card-body">
                <div class="empty-state">
                    <i class="fas fa-chart-area"></i>
                    <h3>Coming Soon</h3>
                    <p>Advanced analytics and visualizations are under development</p>
                </div>
            </div>
        </div>
    `;
}

// User Management Content
function getUserManagementContent() {
    return `
        <div class="page-header">
            <h1>User Management</h1>
            <p>Manage users and their access permissions</p>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>Users</h3>
                <button class="btn btn-primary">
                    <i class="fas fa-plus"></i> Add User
                </button>
            </div>
            <div class="card-body">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Admin User</td>
                            <td>admin@datavista.com</td>
                            <td><span class="badge primary">Administrator</span></td>
                            <td><span class="badge success">Active</span></td>
                            <td>
                                <div class="action-buttons">
                                    <button class="action-btn edit"><i class="fas fa-edit"></i></button>
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td>Data Steward</td>
                            <td>steward@datavista.com</td>
                            <td><span class="badge info">Data Steward</span></td>
                            <td><span class="badge success">Active</span></td>
                            <td>
                                <div class="action-buttons">
                                    <button class="action-btn edit"><i class="fas fa-edit"></i></button>
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td>Data Analyst</td>
                            <td>analyst@datavista.com</td>
                            <td><span class="badge warning">Analyst</span></td>
                            <td><span class="badge success">Active</span></td>
                            <td>
                                <div class="action-buttons">
                                    <button class="action-btn edit"><i class="fas fa-edit"></i></button>
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td>Report Viewer</td>
                            <td>viewer@datavista.com</td>
                            <td><span class="badge">Viewer</span></td>
                            <td><span class="badge success">Active</span></td>
                            <td>
                                <div class="action-buttons">
                                    <button class="action-btn edit"><i class="fas fa-edit"></i></button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// Audit Log Content
function getAuditLogContent() {
    const auditLog = DataStore.getAuditLog();
    
    return `
        <div class="page-header">
            <h1>Audit Log</h1>
            <p>Track all system activities and changes</p>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>Recent Activity</h3>
            </div>
            <div class="card-body">
                ${auditLog.length > 0 ? `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Action</th>
                            <th>Details</th>
                            <th>User</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${auditLog.map(entry => `
                            <tr>
                                <td>${new Date(entry.timestamp).toLocaleString()}</td>
                                <td><span class="badge info">${entry.action}</span></td>
                                <td>${entry.details}</td>
                                <td>${entry.user || 'System'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                ` : `
                <div class="empty-state">
                    <i class="fas fa-history"></i>
                    <h3>No Activity Yet</h3>
                    <p>Audit entries will appear here as actions are performed</p>
                </div>
                `}
            </div>
        </div>
    `;
}

// Settings Content
function getSettingsContent() {
    return `
        <div class="page-header">
            <h1>Settings</h1>
            <p>Configure system settings and preferences</p>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>General Settings</h3>
            </div>
            <div class="card-body">
                <form>
                    <div class="form-group">
                        <label>Organization Name</label>
                        <input type="text" value="DataVista Enterprise" disabled>
                    </div>
                    <div class="form-group">
                        <label>Default Data Classification</label>
                        <select>
                            <option value="Internal" selected>Internal</option>
                            <option value="Public">Public</option>
                            <option value="Confidential">Confidential</option>
                            <option value="Restricted">Restricted</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Quality Check Frequency</label>
                        <select>
                            <option value="daily" selected>Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                    <button type="button" class="btn btn-primary">
                        <i class="fas fa-save"></i> Save Settings
                    </button>
                </form>
            </div>
        </div>
    `;
}

// Modal functions
function openModal(title, body, footer) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = body;
    document.getElementById('modalFooter').innerHTML = footer;
    document.getElementById('modalOverlay').classList.add('active');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
}

// Toast notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-times-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 4000);
}

// Global search handler
function handleGlobalSearch(query) {
    if (query.length < 2) return;
    
    const datasets = DataStore.searchDatasets(query);
    console.log('Search results:', datasets);
}
