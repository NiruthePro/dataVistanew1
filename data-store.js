// DataVista - Central Data Store
// This module manages all application data using localStorage for persistence

const DataStore = {
    // Storage keys
    KEYS: {
        DATASETS: 'datavista_datasets',
        LINEAGE: 'datavista_lineage',
        QUALITY_RULES: 'datavista_quality_rules',
        QUALITY_RESULTS: 'datavista_quality_results',
        USERS: 'datavista_users',
        AUDIT_LOG: 'datavista_audit_log'
    },

    // Initialize with sample data if empty
    init() {
        if (!localStorage.getItem(this.KEYS.DATASETS)) {
            this.setDatasets(this.getSampleDatasets());
        }
        if (!localStorage.getItem(this.KEYS.LINEAGE)) {
            this.setLineage(this.getSampleLineage());
        }
        if (!localStorage.getItem(this.KEYS.QUALITY_RULES)) {
            this.setQualityRules(this.getSampleQualityRules());
        }
        if (!localStorage.getItem(this.KEYS.QUALITY_RESULTS)) {
            this.setQualityResults(this.getSampleQualityResults());
        }
    },

    // Generic get/set methods
    get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },

    set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },

    // Dataset methods
    getDatasets() {
        return this.get(this.KEYS.DATASETS) || [];
    },

    setDatasets(datasets) {
        this.set(this.KEYS.DATASETS, datasets);
    },

    addDataset(dataset) {
        const datasets = this.getDatasets();
        dataset.id = 'DS' + Date.now();
        dataset.createdAt = new Date().toISOString();
        dataset.status = 'Active';
        datasets.push(dataset);
        this.setDatasets(datasets);
        return dataset;
    },

    updateDataset(id, updates) {
        const datasets = this.getDatasets();
        const index = datasets.findIndex(d => d.id === id);
        if (index !== -1) {
            datasets[index] = { ...datasets[index], ...updates, updatedAt: new Date().toISOString() };
            this.setDatasets(datasets);
            return datasets[index];
        }
        return null;
    },

    deleteDataset(id) {
        const datasets = this.getDatasets();
        const filtered = datasets.filter(d => d.id !== id);
        this.setDatasets(filtered);
        // Also delete related lineage and quality data
        this.deleteLineageByDataset(id);
        this.deleteQualityResultsByDataset(id);
    },

    getDatasetById(id) {
        const datasets = this.getDatasets();
        return datasets.find(d => d.id === id);
    },

    searchDatasets(query) {
        const datasets = this.getDatasets();
        const lowerQuery = query.toLowerCase();
        return datasets.filter(d => 
            d.name.toLowerCase().includes(lowerQuery) ||
            d.description?.toLowerCase().includes(lowerQuery) ||
            d.domain?.toLowerCase().includes(lowerQuery)
        );
    },

    // Lineage methods
    getLineage() {
        return this.get(this.KEYS.LINEAGE) || [];
    },

    setLineage(lineage) {
        this.set(this.KEYS.LINEAGE, lineage);
    },

    addLineage(lineageEntry) {
        const lineage = this.getLineage();
        lineageEntry.id = 'LIN' + Date.now();
        lineageEntry.createdAt = new Date().toISOString();
        lineage.push(lineageEntry);
        this.setLineage(lineage);
        return lineageEntry;
    },

    getLineageByDataset(datasetId) {
        const lineage = this.getLineage();
        return lineage.find(l => l.datasetId === datasetId);
    },

    deleteLineageByDataset(datasetId) {
        const lineage = this.getLineage();
        const filtered = lineage.filter(l => l.datasetId !== datasetId);
        this.setLineage(filtered);
    },

    createLineageForDataset(dataset) {
        // Generate lineage based on dataset info
        const lineageEntry = {
            datasetId: dataset.id,
            datasetName: dataset.name,
            upstream: this.generateUpstreamSources(dataset),
            transformations: this.generateTransformations(dataset),
            downstream: this.generateDownstreamTargets(dataset)
        };
        return this.addLineage(lineageEntry);
    },

    generateUpstreamSources(dataset) {
        const sources = [];
        const sourceTypes = ['Database', 'API', 'File', 'Stream'];
        const sourceNames = ['Raw Data Lake', 'Source System', 'External Feed', 'Legacy DB'];
        
        // Generate 1-3 upstream sources
        const count = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < count; i++) {
            sources.push({
                id: 'SRC' + Date.now() + i,
                name: sourceNames[i % sourceNames.length] + ' ' + (i + 1),
                type: sourceTypes[i % sourceTypes.length],
                icon: this.getSourceIcon(sourceTypes[i % sourceTypes.length])
            });
        }
        return sources;
    },

    generateTransformations(dataset) {
        const transforms = [];
        const transformTypes = ['ETL Process', 'Data Cleansing', 'Aggregation', 'Validation'];
        
        // Generate 1-2 transformations
        const count = Math.floor(Math.random() * 2) + 1;
        for (let i = 0; i < count; i++) {
            transforms.push({
                id: 'TRF' + Date.now() + i,
                name: transformTypes[i % transformTypes.length],
                type: 'Transform',
                icon: 'fa-cogs'
            });
        }
        return transforms;
    },

    generateDownstreamTargets(dataset) {
        const targets = [];
        const targetTypes = ['Dashboard', 'Report', 'Data Mart', 'API'];
        const targetNames = ['Analytics Dashboard', 'Executive Report', 'BI Platform', 'Data Service'];
        
        // Generate 1-3 downstream targets
        const count = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < count; i++) {
            targets.push({
                id: 'TGT' + Date.now() + i,
                name: targetNames[i % targetNames.length] + ' ' + (i + 1),
                type: targetTypes[i % targetTypes.length],
                icon: this.getTargetIcon(targetTypes[i % targetTypes.length])
            });
        }
        return targets;
    },

    getSourceIcon(type) {
        const icons = {
            'Database': 'fa-database',
            'API': 'fa-plug',
            'File': 'fa-file-alt',
            'Stream': 'fa-stream'
        };
        return icons[type] || 'fa-cube';
    },

    getTargetIcon(type) {
        const icons = {
            'Dashboard': 'fa-chart-line',
            'Report': 'fa-file-pdf',
            'Data Mart': 'fa-warehouse',
            'API': 'fa-plug'
        };
        return icons[type] || 'fa-cube';
    },

    // Quality Rules methods
    getQualityRules() {
        return this.get(this.KEYS.QUALITY_RULES) || [];
    },

    setQualityRules(rules) {
        this.set(this.KEYS.QUALITY_RULES, rules);
    },

    addQualityRule(rule) {
        const rules = this.getQualityRules();
        rule.id = 'QR' + Date.now();
        rule.createdAt = new Date().toISOString();
        rule.status = 'Active';
        rules.push(rule);
        this.setQualityRules(rules);
        return rule;
    },

    // Quality Results methods
    getQualityResults() {
        return this.get(this.KEYS.QUALITY_RESULTS) || [];
    },

    setQualityResults(results) {
        this.set(this.KEYS.QUALITY_RESULTS, results);
    },

    addQualityResult(result) {
        const results = this.getQualityResults();
        result.id = 'QRS' + Date.now();
        result.executedAt = new Date().toISOString();
        results.push(result);
        this.setQualityResults(results);
        return result;
    },

    getQualityResultsByDataset(datasetId) {
        const results = this.getQualityResults();
        return results.filter(r => r.datasetId === datasetId);
    },

    deleteQualityResultsByDataset(datasetId) {
        const results = this.getQualityResults();
        const filtered = results.filter(r => r.datasetId !== datasetId);
        this.setQualityResults(filtered);
    },

    createQualityCheckForDataset(dataset) {
        // Generate quality check result
        const score = Math.floor(Math.random() * 30) + 70; // 70-100
        const result = {
            datasetId: dataset.id,
            datasetName: dataset.name,
            overallScore: score,
            status: score >= 90 ? 'Passed' : score >= 70 ? 'Warning' : 'Failed',
            checks: [
                {
                    name: 'Null Value Check',
                    status: Math.random() > 0.2 ? 'Passed' : 'Failed',
                    details: 'Checked for null values in required fields'
                },
                {
                    name: 'Data Type Validation',
                    status: Math.random() > 0.1 ? 'Passed' : 'Failed',
                    details: 'Validated data types match schema definition'
                },
                {
                    name: 'Duplicate Check',
                    status: Math.random() > 0.15 ? 'Passed' : 'Failed',
                    details: 'Checked for duplicate records based on key fields'
                },
                {
                    name: 'Range Validation',
                    status: Math.random() > 0.1 ? 'Passed' : 'Failed',
                    details: 'Validated numeric values are within expected ranges'
                },
                {
                    name: 'Referential Integrity',
                    status: Math.random() > 0.2 ? 'Passed' : 'Failed',
                    details: 'Verified foreign key relationships'
                }
            ]
        };
        return this.addQualityResult(result);
    },

    // Audit Log methods
    getAuditLog() {
        return this.get(this.KEYS.AUDIT_LOG) || [];
    },

    addAuditEntry(action, details, user) {
        const log = this.getAuditLog();
        log.unshift({
            id: 'AUD' + Date.now(),
            action,
            details,
            user,
            timestamp: new Date().toISOString()
        });
        // Keep only last 100 entries
        if (log.length > 100) log.pop();
        this.set(this.KEYS.AUDIT_LOG, log);
    },

    // Sample data generators
    getSampleDatasets() {
        return [
            {
                id: 'DS001',
                name: 'Customer Master Data',
                description: 'Central repository for all customer information including demographics and preferences',
                domain: 'Sales',
                owner: 'John Smith',
                classification: 'Confidential',
                format: 'Structured',
                source: 'CRM System',
                refreshFrequency: 'Daily',
                status: 'Active',
                createdAt: '2024-01-15T10:00:00Z',
                recordCount: 150000
            },
            {
                id: 'DS002',
                name: 'Sales Transactions',
                description: 'Historical sales transaction data including orders, returns, and payments',
                domain: 'Finance',
                owner: 'Jane Doe',
                classification: 'Internal',
                format: 'Structured',
                source: 'ERP System',
                refreshFrequency: 'Hourly',
                status: 'Active',
                createdAt: '2024-02-20T14:30:00Z',
                recordCount: 2500000
            },
            {
                id: 'DS003',
                name: 'Product Catalog',
                description: 'Complete product information including specifications, pricing, and inventory',
                domain: 'Operations',
                owner: 'Mike Johnson',
                classification: 'Public',
                format: 'Structured',
                source: 'PIM System',
                refreshFrequency: 'Weekly',
                status: 'Active',
                createdAt: '2024-03-10T09:15:00Z',
                recordCount: 45000
            },
            {
                id: 'DS004',
                name: 'Employee Directory',
                description: 'Employee information including roles, departments, and contact details',
                domain: 'HR',
                owner: 'Sarah Wilson',
                classification: 'Restricted',
                format: 'Structured',
                source: 'HRIS',
                refreshFrequency: 'Daily',
                status: 'Active',
                createdAt: '2024-01-05T11:00:00Z',
                recordCount: 5000
            },
            {
                id: 'DS005',
                name: 'Web Analytics',
                description: 'Website traffic and user behavior analytics data',
                domain: 'Marketing',
                owner: 'Tom Brown',
                classification: 'Internal',
                format: 'Semi-structured',
                source: 'Analytics Platform',
                refreshFrequency: 'Real-time',
                status: 'Active',
                createdAt: '2024-04-01T08:00:00Z',
                recordCount: 10000000
            }
        ];
    },

    getSampleLineage() {
        return [
            {
                id: 'LIN001',
                datasetId: 'DS001',
                datasetName: 'Customer Master Data',
                upstream: [
                    { id: 'SRC001', name: 'CRM Database', type: 'Database', icon: 'fa-database' },
                    { id: 'SRC002', name: 'Marketing Platform', type: 'API', icon: 'fa-plug' }
                ],
                transformations: [
                    { id: 'TRF001', name: 'Data Cleansing', type: 'Transform', icon: 'fa-cogs' },
                    { id: 'TRF002', name: 'Deduplication', type: 'Transform', icon: 'fa-cogs' }
                ],
                downstream: [
                    { id: 'TGT001', name: 'Customer Dashboard', type: 'Dashboard', icon: 'fa-chart-line' },
                    { id: 'TGT002', name: 'Marketing Reports', type: 'Report', icon: 'fa-file-pdf' }
                ],
                createdAt: '2024-01-15T10:00:00Z'
            },
            {
                id: 'LIN002',
                datasetId: 'DS002',
                datasetName: 'Sales Transactions',
                upstream: [
                    { id: 'SRC003', name: 'ERP System', type: 'Database', icon: 'fa-database' },
                    { id: 'SRC004', name: 'POS Systems', type: 'Stream', icon: 'fa-stream' }
                ],
                transformations: [
                    { id: 'TRF003', name: 'ETL Pipeline', type: 'Transform', icon: 'fa-cogs' },
                    { id: 'TRF004', name: 'Aggregation', type: 'Transform', icon: 'fa-cogs' }
                ],
                downstream: [
                    { id: 'TGT003', name: 'Sales Analytics', type: 'Dashboard', icon: 'fa-chart-line' },
                    { id: 'TGT004', name: 'Revenue Forecasting', type: 'Data Mart', icon: 'fa-warehouse' },
                    { id: 'TGT005', name: 'Finance Reports', type: 'Report', icon: 'fa-file-pdf' }
                ],
                createdAt: '2024-02-20T14:30:00Z'
            },
            {
                id: 'LIN003',
                datasetId: 'DS003',
                datasetName: 'Product Catalog',
                upstream: [
                    { id: 'SRC005', name: 'PIM System', type: 'Database', icon: 'fa-database' },
                    { id: 'SRC006', name: 'Supplier Feeds', type: 'File', icon: 'fa-file-alt' }
                ],
                transformations: [
                    { id: 'TRF005', name: 'Data Enrichment', type: 'Transform', icon: 'fa-cogs' }
                ],
                downstream: [
                    { id: 'TGT006', name: 'E-commerce API', type: 'API', icon: 'fa-plug' },
                    { id: 'TGT007', name: 'Inventory Dashboard', type: 'Dashboard', icon: 'fa-chart-line' }
                ],
                createdAt: '2024-03-10T09:15:00Z'
            }
        ];
    },

    getSampleQualityRules() {
        return [
            {
                id: 'QR001',
                name: 'Null Value Check',
                description: 'Check for null values in required fields',
                type: 'Validation',
                status: 'Active',
                createdAt: '2024-01-10T10:00:00Z'
            },
            {
                id: 'QR002',
                name: 'Data Type Validation',
                description: 'Validate that data types match the schema definition',
                type: 'Schema',
                status: 'Active',
                createdAt: '2024-01-12T14:30:00Z'
            },
            {
                id: 'QR003',
                name: 'Duplicate Detection',
                description: 'Identify duplicate records based on key fields',
                type: 'Uniqueness',
                status: 'Active',
                createdAt: '2024-01-15T09:00:00Z'
            },
            {
                id: 'QR004',
                name: 'Range Validation',
                description: 'Validate numeric values are within expected ranges',
                type: 'Validation',
                status: 'Active',
                createdAt: '2024-01-18T11:00:00Z'
            },
            {
                id: 'QR005',
                name: 'Referential Integrity',
                description: 'Verify foreign key relationships are valid',
                type: 'Integrity',
                status: 'Active',
                createdAt: '2024-01-20T16:00:00Z'
            }
        ];
    },

    getSampleQualityResults() {
        return [
            {
                id: 'QRS001',
                datasetId: 'DS001',
                datasetName: 'Customer Master Data',
                overallScore: 94,
                status: 'Passed',
                checks: [
                    { name: 'Null Value Check', status: 'Passed', details: 'No null values found' },
                    { name: 'Data Type Validation', status: 'Passed', details: 'All types valid' },
                    { name: 'Duplicate Check', status: 'Passed', details: 'No duplicates found' },
                    { name: 'Range Validation', status: 'Passed', details: 'All values in range' },
                    { name: 'Referential Integrity', status: 'Warning', details: '2 orphan records found' }
                ],
                executedAt: '2024-12-01T08:00:00Z'
            },
            {
                id: 'QRS002',
                datasetId: 'DS002',
                datasetName: 'Sales Transactions',
                overallScore: 87,
                status: 'Warning',
                checks: [
                    { name: 'Null Value Check', status: 'Warning', details: '15 null values in optional fields' },
                    { name: 'Data Type Validation', status: 'Passed', details: 'All types valid' },
                    { name: 'Duplicate Check', status: 'Passed', details: 'No duplicates found' },
                    { name: 'Range Validation', status: 'Warning', details: '3 values outside expected range' },
                    { name: 'Referential Integrity', status: 'Passed', details: 'All references valid' }
                ],
                executedAt: '2024-12-01T08:15:00Z'
            },
            {
                id: 'QRS003',
                datasetId: 'DS003',
                datasetName: 'Product Catalog',
                overallScore: 98,
                status: 'Passed',
                checks: [
                    { name: 'Null Value Check', status: 'Passed', details: 'No null values found' },
                    { name: 'Data Type Validation', status: 'Passed', details: 'All types valid' },
                    { name: 'Duplicate Check', status: 'Passed', details: 'No duplicates found' },
                    { name: 'Range Validation', status: 'Passed', details: 'All values in range' },
                    { name: 'Referential Integrity', status: 'Passed', details: 'All references valid' }
                ],
                executedAt: '2024-12-01T08:30:00Z'
            }
        ];
    }
};

// Initialize data store
DataStore.init();
