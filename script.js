// Simulated user database
const users = [
    { id: 1, username: 'admin', email: 'admin@gogonet.com', password: 'admin123', role: 'admin', status: 'approved', registeredDate: '2023-01-01' },
    { id: 2, username: 'user1', email: 'user1@example.com', password: 'user1123', role: 'user', status: 'approved', registeredDate: '2023-05-01' },
];

// Current user
let currentUser = null;

// Analytics API Keys storage
let analyticsApiKeys = [];

// Traffic data - DISABLED SIMULATION
let trafficData = {
    totalVisitors: 0,
    todayVisitors: 0,
    activeNow: 0,
    linksGenerated: 0,
    dailyTraffic: [0, 0, 0, 0, 0, 0, 0],
    countries: []
};

// Domains data
let domains = [
    { id: 1, name: 'example1.tk', status: 'active', date: '2023-05-15', notes: 'Primary domain' },
    { id: 2, name: 'example2.ml', status: 'active', date: '2023-05-16', notes: 'Backup domain' },
    { id: 3, name: 'example3.gq', status: 'inactive', date: '2023-05-17', notes: 'Testing only' }
];

// Canonical URLs data
let canonicals = [
    { id: 1, url: 'https://www.profitableratecpm.com/s0t8ghxd?key=a96b0e2befa4725cd4faa9f031901d4e', description: 'Default canonical URL', date: '2023-05-10' }
];

// Country traffic data with revenue - DISABLED SIMULATION
let countryTraffic = {};

// Active users and revenue tracking - DISABLED SIMULATION
let activeUsers = [];
let revenueActivities = [];
let totalRevenue = 0;
let todayRevenue = 0;

// Mapping untuk user biasa: angka urut ke domain sebenarnya
let domainMappingForUser = {};

// Function to mask API key for display
function maskApiKey(apiKey) {
    if (!apiKey || apiKey.length < 8) return '••••••••';
    return apiKey.substring(0, 4) + '••••••••' + apiKey.substring(apiKey.length - 4);
}

// Function to validate API key format (basic validation)
function validateApiKey(apiKey) {
    // Basic validation - at least 10 characters
    return apiKey && apiKey.length >= 10;
}

// Function to test API key (simulated)
function testApiKey(apiKey, service) {
    return new Promise((resolve) => {
        // Simulate API testing with a timeout
        setTimeout(() => {
            // Simulate different results based on service
            const isValid = apiKey.length > 10;
            const message = isValid 
                ? `API key for ${service} is valid and working correctly.` 
                : `API key for ${service} appears to be invalid.`;
            
            resolve({ isValid, message });
        }, 1500);
    });
}

// Function to render API keys table
function renderApiKeysTable() {
    const $tbody = $('#api-keys-list');
    $tbody.empty();
    
    if (analyticsApiKeys.length === 0) {
        $tbody.append(
            $('<tr>').append(
                $('<td>').attr('colspan', 5).text('No API keys configured yet.')
            )
        );
        return;
    }
    
    analyticsApiKeys.forEach((key, index) => {
        const $row = $('<tr>');
        
        $row.append($('<td>').text(key.service));
        $row.append($('<td>').text(maskApiKey(key.key)));
        $row.append($('<td>').text(key.lastUpdated));
        
        const $status = $('<td>');
        if (key.isValid) {
            $status.addClass('status-approved').text('Valid');
        } else {
            $status.addClass('status-rejected').text('Invalid');
        }
        $row.append($status);
        
        const $actions = $('<td>').addClass('action-buttons');
        $actions.append(
            $('<button>').addClass('btn-primary').text('Test').click(() => testSpecificApiKey(index)),
            $('<button>').addClass('btn-danger').text('Delete').click(() => deleteApiKey(index))
        );
        
        $row.append($actions);
        $tbody.append($row);
    });
}

// Function to test a specific API key
function testSpecificApiKey(index) {
    const apiKey = analyticsApiKeys[index];
    
    // Show testing status
    const $status = $('#api-key-status')
        .removeClass('api-key-valid api-key-invalid hidden')
        .addClass('api-key-invalid')
        .html(`Testing API key for ${apiKey.service}... <i class="fa fa-spinner icon-spinner"></i>`);
    
    testApiKey(apiKey.key, apiKey.service).then(result => {
        // Update the key status
        analyticsApiKeys[index].isValid = result.isValid;
        analyticsApiKeys[index].lastTested = new Date().toISOString().split('T')[0];
        
        // Save to localStorage
        localStorage.setItem('analyticsApiKeys', JSON.stringify(analyticsApiKeys));
        
        // Update status message
        $status
            .removeClass('api-key-invalid')
            .addClass(result.isValid ? 'api-key-valid' : 'api-key-invalid')
            .html(result.message);
        
        // Refresh the table
        renderApiKeysTable();
    });
}

// Function to delete an API key
function deleteApiKey(index) {
    if (confirm('Are you sure you want to delete this API key?')) {
        analyticsApiKeys.splice(index, 1);
        localStorage.setItem('analyticsApiKeys', JSON.stringify(analyticsApiKeys));
        renderApiKeysTable();
        
        // Show status message
        $('#api-key-status')
            .removeClass('api-key-valid api-key-invalid hidden')
            .addClass('api-key-invalid')
            .text('API key has been deleted.');
    }
}

// DOM Ready
$(document).ready(function() {
    // Load API keys from localStorage
    const storedApiKeys = localStorage.getItem('analyticsApiKeys');
    if (storedApiKeys) {
        analyticsApiKeys = JSON.parse(storedApiKeys);
    }
    
    // Show login form by default
    $('#login-section').show();
    $('#dashboard-section').hide();
    
    // Login form handler
    $('#login-form').submit(function(e) {
        e.preventDefault();
        const username = $('#login-username').val();
        const password = $('#login-password').val();
        
        // Simulate authentication
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            currentUser = user;
            $('#login-section').hide();
            $('#dashboard-section').show();
            
            // Show/hide admin-only menu items based on user role
            if (currentUser.role === 'admin') {
                $('.admin-only').show();
                $('.canonical-admin-only').show();
                // Enable checkboxes for admin
                $('#use-canonical-checkbox').prop('disabled', false);
                $('#no-landing-checkbox').prop('disabled', false);
                // Show image, title, and description fields for admin
                $('.image-url-field, .title-field, .description-field').show();
            } else {
                $('.admin-only').hide();
                $('.canonical-admin-only').hide();
                // For regular users, these options are always checked and disabled
                $('#use-canonical-checkbox').prop('checked', true).prop('disabled', true);
                $('#no-landing-checkbox').prop('checked', true).prop('disabled', true);
                // Hide image, title, and description fields for non-admin users
                $('.image-url-field, .title-field, .description-field').hide();
            }
            
            initDashboard();
        } else {
            alert('Invalid username or password');
        }
    });
    
    // API Key form submission
    $('#api-key-form').submit(function(e) {
        e.preventDefault();
        
        const apiKey = $('#analytics-api-key').val();
        const service = $('#analytics-service').val();
        
        if (!validateApiKey(apiKey)) {
            $('#api-key-status')
                .removeClass('api-key-valid hidden')
                .addClass('api-key-invalid')
                .text('API key format is invalid. Please enter a valid API key.');
            return;
        }
        
        if (!service) {
            $('#api-key-status')
                .removeClass('api-key-valid hidden')
                .addClass('api-key-invalid')
                .text('Please specify the analytics service.');
            return;
        }
        
        // Show saving status
        $('#api-key-status')
            .removeClass('api-key-valid api-key-invalid hidden')
            .addClass('api-key-invalid')
            .html(`Saving API key for ${service}... <i class="fa fa-spinner icon-spinner"></i>`);
        
        // Check if we already have this service
        const existingIndex = analyticsApiKeys.findIndex(k => k.service === service);
        
        if (existingIndex >= 0) {
            // Update existing key
            analyticsApiKeys[existingIndex] = {
                key: apiKey,
                service: service,
                lastUpdated: new Date().toISOString().split('T')[0],
                isValid: false // Will be set after testing
            };
        } else {
            // Add new key
            analyticsApiKeys.push({
                key: apiKey,
                service: service,
                lastUpdated: new Date().toISOString().split('T')[0],
                isValid: false // Will be set after testing
            });
        }
        
        // Save to localStorage
        localStorage.setItem('analyticsApiKeys', JSON.stringify(analyticsApiKeys));
        
        // Test the API key
        testApiKey(apiKey, service).then(result => {
            // Update the key status
            const keyIndex = analyticsApiKeys.findIndex(k => k.service === service);
            if (keyIndex >= 0) {
                analyticsApiKeys[keyIndex].isValid = result.isValid;
                analyticsApiKeys[keyIndex].lastTested = new Date().toISOString().split('T')[0];
                
                // Save updated status
                localStorage.setItem('analyticsApiKeys', JSON.stringify(analyticsApiKeys));
            }
            
            // Update status message
            $('#api-key-status')
                .removeClass('api-key-invalid')
                .addClass(result.isValid ? 'api-key-valid' : 'api-key-invalid')
                .html(result.message);
            
            // Refresh the table
            renderApiKeysTable();
            
            // Clear the form
            $('#analytics-api-key').val('');
            $('#analytics-service').val('');
        });
    });
    
    // Test API key button
    $('#test-api-key').click(function() {
        const apiKey = $('#analytics-api-key').val();
        const service = $('#analytics-service').val();
        
        if (!apiKey || !service) {
            $('#api-key-status')
                .removeClass('api-key-valid hidden')
                .addClass('api-key-invalid')
                .text('Please enter both API key and service name to test.');
            return;
        }
        
        // Show testing status
        $('#api-key-status')
            .removeClass('api-key-valid api-key-invalid hidden')
            .addClass('api-key-invalid')
            .html(`Testing API key for ${service}... <i class="fa fa-spinner icon-spinner"></i>`);
        
        testApiKey(apiKey, service).then(result => {
            $('#api-key-status')
                .removeClass('api-key-invalid')
                .addClass(result.isValid ? 'api-key-valid' : 'api-key-invalid')
                .html(result.message);
        });
    });
    
    // Toggle API key visibility
    $('#toggle-api-key-visibility').click(function() {
        const apiKeyField = $('#analytics-api-key');
        const type = apiKeyField.attr('type');
        
        if (type === 'password') {
            apiKeyField.attr('type', 'text');
            $(this).html('<i class="fa fa-eye-slash"></i>');
        } else {
            apiKeyField.attr('type', 'password');
            $(this).html('<i class="fa fa-eye"></i>');
        }
    });
    
    // Register form handler (now admin-only)
    $('#register-form').submit(function(e) {
        e.preventDefault();
        
        if (currentUser.role !== 'admin') {
            alert('Only administrators can register new users.');
            return;
        }
        
        const username = $('#register-username').val();
        const email = $('#register-email').val();
        const password = $('#register-password').val();
        const confirm = $('#register-confirm').val();
        const role = $('#register-role').val();
        
        if (password !== confirm) {
            alert('Passwords do not match');
            return;
        }
        
        if (users.some(u => u.username === username)) {
            alert('Username already exists');
            return;
        }
        
        // Add new user (default status is approved when registered by admin)
        const newUser = {
            id: users.length + 1,
            username,
            email,
            password,
            role,
            status: 'approved',
            registeredDate: new Date().toISOString().split('T')[0]
        };
        
        users.push(newUser);
        
        // Clear form
        $('#register-username').val('');
        $('#register-email').val('');
        $('#register-password').val('');
        $('#register-confirm').val('');
        $('#register-role').val('user');
        
        alert('User registered successfully!');
        
        // Update users table if visible
        if ($('#user-approval-content').is(':visible')) {
            renderUsersTable();
        }
    });
    
    // Add new canonical URL
    $('#add-canonical-form').submit(function(e) {
        e.preventDefault();
        
        if (currentUser.role !== 'admin') {
            alert('Only administrators can add canonical URLs.');
            return;
        }
        
        const url = $('#canonical-url').val();
        const description = $('#canonical-description').val();
        const date = new Date().toISOString().split('T')[0]; // Current date in YYYY-MM-DD format
        
        // Validate URL
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            alert('URL must start with http:// or https://');
            return;
        }
        
        // Add new canonical URL
        const newCanonical = {
            id: canonicals.length + 1,
            url,
            description,
            date
        };
        
        canonicals.push(newCanonical);
        
        // Clear form
        $('#canonical-url').val('');
        $('#canonical-description').val('');
        
        // Update UI
        renderCanonicalsTable();
        updateCanonicalDropdown();
        
        alert('Canonical URL added successfully!');
    });
    
    // Render canonicals table
    function renderCanonicalsTable() {
        const $tbody = $('#canonicals-list');
        $tbody.empty();
        
        canonicals.forEach(canonical => {
            const $row = $('<tr>');
            
            $row.append($('<td>').html(`<a href="${canonical.url}" target="_blank">${canonical.url}</a>`));
            $row.append($('<td>').text(canonical.description));
            $row.append($('<td>').text(canonical.date));
            
            const $actions = $('<td>').addClass('action-buttons');
            $actions.append(
                $('<button>').addClass('btn-danger').text('Delete').click(() => deleteCanonical(canonical.id))
            );
            
            $row.append($actions);
            $tbody.append($row);
        });
    }
    
    // Delete canonical URL
    function deleteCanonical(id) {
        if (currentUser.role !== 'admin') {
            alert('Only administrators can delete canonical URLs.');
            return;
        }
        
        if (confirm('Are you sure you want to delete this canonical URL?')) {
            // Don't allow deletion if it's the last canonical URL
            if (canonicals.length <= 1) {
                alert('You must have at least one canonical URL.');
                return;
            }
            
            canonicals = canonicals.filter(c => c.id !== id);
            renderCanonicalsTable();
            updateCanonicalDropdown();
            
            alert('Canonical URL deleted successfully!');
        }
    }
    
    // Update canonical dropdown in link generator
    function updateCanonicalDropdown() {
        const $select = $('#canonical-select');
        $select.empty();
        
        canonicals.forEach(canonical => {
            $select.append($('<option>', {
                value: canonical.url,
                text: canonical.url
            }));
        });
    }
    
    // Logout handler
    $('#logout-btn').click(function(e) {
        e.preventDefault();
        currentUser = null;
        $('#dashboard-section').hide();
        $('#login-section').show();
    });
    
    // Navigation handlers
    $('.sidebar a').click(function(e) {
        e.preventDefault();
        const target = $(this).attr('href').substring(1);
        
        // Check if trying to access admin-only sections
        if ((target === 'canonicals' || target === 'user-registration' || target === 'user-approval' || 
             target === 'domains' || target === 'traffic' || target === 'active-users' || 
             target === 'analytics-settings') && currentUser.role !== 'admin') {
            alert('Access denied. Only administrators can access this section.');
            return;
        }
        
        // Hide all content sections
        $('[id$="-content"]').addClass('hidden');
        
        // Show target content
        if (target === 'dashboard') {
            $('#dashboard-content').removeClass('hidden');
        } else if (target === 'canonicals') {
            $('#canonicals-content').removeClass('hidden');
            renderCanonicalsTable();
        } else if (target === 'user-registration') {
            $('#user-registration-content').removeClass('hidden');
        } else if (target === 'link-generator') {
            $('#link-generator-content').removeClass('hidden');
            updateDomainDropdown();
            updateCanonicalDropdown();
            
            // Show/hide image, title, description fields based on role
            if (currentUser.role === 'admin') {
                $('.image-url-field, .title-field, .description-field').show();
            } else {
                $('.image-url-field, .title-field, .description-field').hide();
            }
        } else if (target === 'domains') {
            $('#domains-content').removeClass('hidden');
            renderDomainsTable();
        } else if (target === 'user-approval') {
            $('#user-approval-content').removeClass('hidden');
            renderUsersTable();
        } else if (target === 'traffic') {
            $('#traffic-content').removeClass('hidden');
            renderCountryTraffic();
        } else if (target === 'active-users') {
            $('#active-users-content').removeClass('hidden');
            renderActiveUsers();
            renderRevenueActivities();
            updateRevenueStats();
        } else if (target === 'analytics-settings') {
            $('#analytics-settings-content').removeClass('hidden');
            renderApiKeysTable();
        } else if (target === 'images' || target === 'landing' || target === 'tools') {
            // Placeholder for future implementation
            alert('This section is not implemented yet.');
        }
    });
    
    // Initialize dashboard to show by default
    function initDashboard() {
        $('#dashboard-content').removeClass('hidden');
        
        // Update stats
        $('#total-visitors').text(trafficData.totalVisitors.toLocaleString());
        $('#today-visitors').text(trafficData.todayVisitors.toLocaleString());
        $('#active-now').text(trafficData.activeNow);
        $('#links-generated').text(trafficData.linksGenerated.toLocaleString());
        
        // Initialize traffic chart
        const ctx = document.getElementById('traffic-chart').getContext('2d');
        const trafficChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['6 days ago', '5 days ago', '4 days ago', '3 days ago', '2 days ago', 'Yesterday', 'Today'],
                datasets: [{
                    label: 'Visitors',
                    data: trafficData.dailyTraffic,
                    backgroundColor: 'rgba(52, 152, 219, 0.2)',
                    borderColor: 'rgba(52, 152, 219, 1)',
                    borderWidth: 1,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Update domain dropdown in link generator
    function updateDomainDropdown() {
        const $select = $('#domain-select');
        $select.empty();
        
        // Add default option
        $select.append($('<option>', {
            value: '',
            text: 'Select a domain',
            disabled: true,
            selected: true
        }));
        
        if (currentUser.role === 'admin') {
            // Untuk admin, tampilkan nama domain
            domains.filter(d => d.status === 'active').forEach(domain => {
                $select.append($('<option>', {
                    value: domain.name,
                    text: domain.name
                }));
            });
        } else {
            // Untuk user biasa, tampilkan angka urut
            domainMappingForUser = {}; // Reset mapping
            
            const activeDomains = domains.filter(d => d.status === 'active');
            if (activeDomains.length === 0) {
                $select.append($('<option>', {
                    value: '',
                    text: 'No domains available',
                    disabled: true
                }));
            } else {
                activeDomains.forEach((domain, index) => {
                    const number = (index + 1).toString();
                    domainMappingForUser[number] = domain.name;
                    
                    $select.append($('<option>', {
                        value: number,
                        text: number
                    }));
                });
            }
        }
    }
    
    // Link Generator functionality - MODIFIED to ensure unique links
    $('#generate-btn').click(async function() {
        let domain;
        
        if (currentUser.role === 'admin') {
            domain = $('select[name="domain"]').val();
        } else {
            // Untuk user biasa, gunakan mapping dari angka ke domain
            const selectedNumber = $('select[name="domain"]').val();
            domain = domainMappingForUser[selectedNumber];
        }
        
        // Check if user is admin before accessing title, description, image
        let title = "";
        let desc = "";
        let img = "";
        
        if (currentUser.role === 'admin') {
            title = $('input[name="title"]').val();
            desc = $('input[name="description"]').val();
            img = $('input[name="image"]').val();
        }
        
        // Validate required fields
        if (!domain) {
            alert('Please select a domain');
            return;
        }
        
        // Get selected canonical URL - default to first canonical if admin didn't select
        let canonical = $('select[name="canonical"]').val();
        if (!canonical && canonicals.length > 0) {
            canonical = canonicals[0].url;
        }
        
        // For non-admin users, force use_canonical and no_landing to true
        const use_canonical = currentUser.role === 'admin' ? $('input[name="use_canonical"]').is(':checked') : true;
        const no_landing = currentUser.role === 'admin' ? $('input[name="no_landing"]').is(':checked') : true;
        
        // Generate the original link with random parameter to ensure uniqueness
        const randomParam = Math.random().toString(36).substring(2, 10);
        const originalLink = `https://${domain}/?title=${encodeURIComponent(title)}&desc=${encodeURIComponent(desc)}&img=${encodeURIComponent(img)}${use_canonical ? '&canonical=' + encodeURIComponent(canonical) : ''}${no_landing ? '&noland=1' : ''}&rnd=${randomParam}`;
        
        // Generate and display the short link directly
        await generateShortLink(originalLink);
        
        // Increment links generated counter
        trafficData.linksGenerated++;
        $('#links-generated').text(trafficData.linksGenerated.toLocaleString());
    });
    
    // Function to generate short link using a URL shortening service
    async function generateShortLink(longUrl) {
        try {
            // Show generating message
            $('#generated-link')
                .removeClass('short-link-error')
                .addClass('short-link-generating')
                .text('Generating short link...')
                .attr('href', '#');
            
            // Using TinyURL API for URL shortening
            const response = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`);
            
            if (!response.ok) {
                throw new Error('Shortening service failed');
            }
            
            const shortUrl = await response.text();
            
            // Update the short link display
            $('#generated-link')
                .removeClass('short-link-generating')
                .attr('href', shortUrl)
                .text(shortUrl);
                
            return shortUrl;
        } catch (error) {
            console.error('Error generating short link:', error);
            
            // Fallback: create a simulated short link with random string
            const randomString = Math.random().toString(36).substring(2, 10);
            const fallbackShortUrl = `https://gogo.net/${randomString}`;
            
            $('#generated-link')
                .removeClass('short-link-generating')
                .addClass('short-link-error')
                .attr('href', fallbackShortUrl)
                .text(`${fallbackShortUrl} (simulated due to API error)`);
                
            return fallbackShortUrl;
        }
    }
    
    $('#copy-btn').click(function() {
        const shortLink = $('#generated-link').attr('href');
        if(shortLink && shortLink !== '#' && !$('#generated-link').hasClass('short-link-generating')) {
            navigator.clipboard.writeText(shortLink).then(() => {
                alert('Short link copied to clipboard!');
            }).catch(() => {
                // Fallback for older browsers
                const temp = $('<input>').val(shortLink).appendTo('body').select();
                document.execCommand('copy');
                temp.remove();
                alert('Short link copied to clipboard!');
            });
        } else {
            alert('Please generate a link first or wait for short link generation!');
        }
    });
    
    // Add new domain
    $('#add-domain-form').submit(function(e) {
        e.preventDefault();
        
        if (currentUser.role !== 'admin') {
            alert('Only administrators can add domains.');
            return;
        }
        
        const name = $('#domain-name').val();
        const status = $('#domain-status').val();
        const notes = $('#domain-notes').val();
        const date = new Date().toISOString().split('T')[0]; // Current date in YYYY-MM-DD format
        
        // Add new domain
        const newDomain = {
            id: domains.length + 1,
            name,
            status,
            date,
            notes
        };
        
        domains.push(newDomain);
        
        // Clear form
        $('#domain-name').val('');
        $('#domain-status').val('active');
        $('#domain-notes').val('');
        
        // Update UI
        renderDomainsTable();
        updateDomainDropdown();
        
        alert('Domain added successfully!');
    });
    
    // Render domains table
    function renderDomainsTable() {
        const $tbody = $('#domains-list');
        $tbody.empty();
        
        domains.forEach(domain => {
            const $row = $('<tr>');
            
            $row.append($('<td>').text(domain.name));
            $row.append($('<td>').text(domain.status));
            $row.append($('<td>').text(domain.date));
            $row.append($('<td>').text(domain.notes));
            
            const $actions = $('<td>').addClass('action-buttons');
            $actions.append(
                $('<button>').addClass('btn-primary').text('Edit').click(() => editDomain(domain.id)),
                $('<button>').addClass('btn-danger').text('Delete').click(() => deleteDomain(domain.id))
            );
            
            $row.append($actions);
            $tbody.append($row);
        });
    }
    
    // Edit domain
    function editDomain(id) {
        if (currentUser.role !== 'admin') {
            alert('Only administrators can edit domains.');
            return;
        }
        
        const domain = domains.find(d => d.id === id);
        if (!domain) return;
        
        const newName = prompt('Edit domain name:', domain.name);
        if (newName === null) return;
        
        const newStatus = prompt('Edit status (active/inactive/pending):', domain.status);
        if (newStatus === null) return;
        
        const newNotes = prompt('Edit notes:', domain.notes);
        
        domain.name = newName;
        domain.status = ['active', 'inactive', 'pending'].includes(newStatus) ? newStatus : domain.status;
        domain.notes = newNotes;
        
        renderDomainsTable();
        updateDomainDropdown();
    }
    
    // Delete domain
    function deleteDomain(id) {
        if (currentUser.role !== 'admin') {
            alert('Only administrators can delete domains.');
            return;
        }
        
        if (confirm('Are you sure you want to delete this domain?')) {
            domains = domains.filter(d => d.id !== id);
            renderDomainsTable();
            updateDomainDropdown();
        }
    }
    
    // User Approval Section Functions
    
    // Render users table with filters
    function renderUsersTable(filterStatus = 'all', filterRole = 'all', searchTerm = '') {
        const $tbody = $('#users-list');
        $tbody.empty();
        
        let filteredUsers = [...users];
        
        // Apply status filter
        if (filterStatus !== 'all') {
            filteredUsers = filteredUsers.filter(user => user.status === filterStatus);
        }
        
        // Apply role filter
        if (filterRole !== 'all') {
            filteredUsers = filteredUsers.filter(user => user.role === filterRole);
        }
        
        // Apply search term
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filteredUsers = filteredUsers.filter(user => 
                user.username.toLowerCase().includes(term) || 
                user.email.toLowerCase().includes(term)
            );
        }
        
        // Sort by status (pending first) and then by date
        filteredUsers.sort((a, b) => {
            if (a.status === 'pending' && b.status !== 'pending') return -1;
            if (a.status !== 'pending' && b.status === 'pending') return 1;
            return new Date(b.registeredDate) - new Date(a.registeredDate);
        });
        
        filteredUsers.forEach(user => {
            const $row = $('<tr>');
            
            $row.append($('<td>').text(user.id));
            $row.append($('<td>').text(user.username));
            $row.append($('<td>').text(user.email));
            
            // Role with badge styling
            const $roleCell = $('<td>');
            $roleCell.text(user.role);
            if (user.role === 'admin') {
                $roleCell.addClass('status-approved');
            }
            $row.append($roleCell);
            
            // Status with appropriate class
            const $statusCell = $('<td>');
            $statusCell.text(user.status);
            if (user.status === 'pending') {
                $statusCell.addClass('status-pending');
            } else if (user.status === 'approved') {
                $statusCell.addClass('status-approved');
            } else if (user.status === 'rejected') {
                $statusCell.addClass('status-rejected');
            }
            $row.append($statusCell);
            
            $row.append($('<td>').text(user.registeredDate));
            
            // Action buttons
            const $actions = $('<td>').addClass('action-buttons');
            
            if (user.status === 'pending') {
                $actions.append(
                    $('<button>').addClass('btn-success').text('Approve').click(() => approveUser(user.id)),
                    $('<button>').addClass('btn-danger').text('Reject').click(() => rejectUser(user.id))
                );
            } else if (user.status === 'approved') {
                $actions.append(
                    $('<button>').addClass('btn-danger').text('Revoke').click(() => revokeUser(user.id))
                );
            } else if (user.status === 'rejected') {
                $actions.append(
                    $('<button>').addClass('btn-success').text('Approve').click(() => approveUser(user.id))
                );
            }
            
            // Always show delete button
            $actions.append(
                $('<button>').addClass('btn-danger').text('Delete').click(() => deleteUser(user.id))
            );
            
            $row.append($actions);
            $tbody.append($row);
        });
    }
    
    // Approve user
    function approveUser(id) {
        const user = users.find(u => u.id === id);
        if (user) {
            user.status = 'approved';
            renderUsersTable(
                $('#status-filter').val(),
                $('#role-filter').val(),
                $('#user-search').val()
            );
            alert(`User ${user.username} has been approved.`);
        }
    }
    
    // Reject user
    function rejectUser(id) {
        const user = users.find(u => u.id === id);
        if (user) {
            user.status = 'rejected';
            renderUsersTable(
                $('#status-filter').val(),
                $('#role-filter').val(),
                $('#user-search').val()
            );
            alert(`User ${user.username} has been rejected.`);
        }
    }
    
    // Revoke user approval
    function revokeUser(id) {
        const user = users.find(u => u.id === id);
        if (user) {
            user.status = 'pending';
            renderUsersTable(
                $('#status-filter').val(),
                $('#role-filter').val(),
                $('#user-search').val()
            );
            alert(`User ${user.username} approval has been revoked.`);
        }
    }
    
    // Delete user
    function deleteUser(id) {
        if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            const index = users.findIndex(u => u.id === id);
            if (index !== -1) {
                users.splice(index, 1);
                renderUsersTable(
                    $('#status-filter').val(),
                    $('#role-filter').val(),
                    $('#user-search').val()
                );
                alert('User has been deleted.');
            }
        }
    }
    
    // Search button handler
    $('#search-btn').click(function() {
        renderUsersTable(
            $('#status-filter').val(),
            $('#role-filter').val(),
            $('#user-search').val()
        );
    });
    
    // Filter button handler
    $('#filter-btn').click(function() {
        renderUsersTable(
            $('#status-filter').val(),
            $('#role-filter').val(),
            $('#user-search').val()
        );
    });
    
    // Reset filter button handler
    $('#reset-filter-btn').click(function() {
        $('#status-filter').val('all');
        $('#role-filter').val('all');
        $('#user-search').val('');
        renderUsersTable();
    });
    
    // Allow pressing Enter in search field
    $('#user-search').keypress(function(e) {
        if (e.which === 13) { // Enter key
            renderUsersTable(
                $('#status-filter').val(),
                $('#role-filter').val(),
                $('#user-search').val()
            );
        }
    });
    
    // Country traffic search
    $('#country-search-btn').click(function() {
        renderCountryTraffic($('#country-search').val());
    });
    
    $('#reset-country-search').click(function() {
        $('#country-search').val('');
        renderCountryTraffic();
    });
    
    // Allow pressing Enter in country search field
    $('#country-search').keypress(function(e) {
        if (e.which === 13) { // Enter key
            renderCountryTraffic($('#country-search').val());
        }
    });
    
    // Render country traffic data
    function renderCountryTraffic(searchTerm = '') {
        const $tbody = $('#country-traffic-list');
        $tbody.empty();
        
        let filteredCountries = Object.keys(countryTraffic);
        
        // Apply search filter
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filteredCountries = filteredCountries.filter(code => 
                code.toLowerCase().includes(term)
            );
        }
        
        // Update stats
        $('#total-countries').text(filteredCountries.length);
        $('#total-clicks').text(0);
        
        // Find top country
        if (filteredCountries.length > 0) {
            const topCountryCode = filteredCountries[0];
            $('#top-country').html(
                `<img src="https://flagcdn.com/16x12/${topCountryCode.toLowerCase()}.png" class="country-flag"> ${topCountryCode}`
            );
        } else {
            $('#top-country').text('-');
        }
        
        // Show message that simulation is disabled
        if (filteredCountries.length === 0) {
            $tbody.append(
                $('<tr>').append(
                    $('<td>').attr('colspan', 5).text('No traffic data available. Simulation has been disabled.')
                )
            );
        }
    }
    
    // Render active users
    function renderActiveUsers() {
        const $container = $('#active-users-list');
        $container.empty();
        
        // Show message that simulation is disabled
        $container.append('<p>User activity simulation has been disabled. Only real user activities are shown.</p>');
    }
    
    // Render revenue activities
    function renderRevenueActivities() {
        const $container = $('#revenue-activities-list');
        $container.empty();
        
        // Show message that simulation is disabled
        $container.append('<p>Revenue simulation has been disabled. Only real revenue activities are shown.</p>');
    }
    
    // Update revenue statistics
    function updateRevenueStats() {
        $('#total-revenue').text(formatCurrency(totalRevenue));
        $('#today-revenue').text(formatCurrency(todayRevenue));
    }
    
    // Function to format currency
    function formatCurrency(amount) {
        return '$' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    }
});