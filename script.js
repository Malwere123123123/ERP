// Sistema ERP BrandLens - Versão Corrigida
let currentUser = null;
let data = {
    clients: [],
    sales: [],
    services: [
        { id: 1, name: 'Pacote Básico', description: 'Pacote básico de fotos', price: 500 },
        { id: 2, name: 'Pacote Premium', description: 'Pacote premium com edição avançada', price: 800 },
        { id: 3, name: 'Foto Avulsa', description: 'Foto individual', price: 50 }
    ],
    settings: {
        companyName: 'BrandLens LTDA',
        defaultPackagePrice: 500,
        defaultImagePrice: 50,
        monthlyRevenueGoal: 10000,
        monthlySalesGoal: 20
    }
};
let charts = {};

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    setupEventListeners();
    checkAuth();
});

// Configurar event listeners
function setupEventListeners() {
    // Login
    document.getElementById('login-button').addEventListener('click', handleLogin);
    document.getElementById('password-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleLogin();
    });

    // Navegação
    document.querySelectorAll('.nav-button').forEach(button => {
        button.addEventListener('click', function(e) {
            handleNavigation(e.target.dataset.target);
        });
    });

    // Vendas
    document.getElementById('sale-form').addEventListener('submit', handleSaleSubmit);

    // Clientes
    document.getElementById('add-client-button').addEventListener('click', showClientModal);
    document.getElementById('cancel-client-button').addEventListener('click', hideClientModal);
    document.getElementById('client-form').addEventListener('submit', handleClientSubmit);

    // Serviços
    document.getElementById('add-service-button').addEventListener('click', showServiceModal);
    document.getElementById('cancel-service-button').addEventListener('click', hideServiceModal);
    document.getElementById('service-form').addEventListener('submit', handleServiceSubmit);

    // Configurações
    document.getElementById('settings-form').addEventListener('submit', handleSettingsSubmit);
    document.getElementById('clear-data-button').addEventListener('click', handleClearData);

    // Logoff
    document.getElementById('logout-button').addEventListener('click', handleLogout);
}

// Sistema de autenticação
function checkAuth() {
    const hashedPassword = localStorage.getItem('brandlens_password');
    if (!hashedPassword) {
        showLoginScreen();
    } else {
        currentUser = 'authenticated';
        showMainScreen();
    }
}

async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function handleLogin() {
    const password = document.getElementById('password-input').value;
    const messageEl = document.getElementById('login-message');

    if (!password) {
        showMessage(messageEl, 'Por favor, digite uma senha.', 'error');
        return;
    }

    // Validação de senha
    if (password.length < 6 || !/(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
        showMessage(messageEl, 'A senha deve ter pelo menos 6 caracteres, incluindo letras e números.', 'error');
        return;
    }

    const hashedPassword = await hashPassword(password);
    const storedPassword = localStorage.getItem('brandlens_password');

    if (!storedPassword) {
        // Primeiro acesso
        localStorage.setItem('brandlens_password', hashedPassword);
        showMessage(messageEl, 'Senha cadastrada com sucesso!', 'success');
        setTimeout(() => {
            currentUser = 'authenticated';
            showMainScreen();
        }, 1500);
    } else if (storedPassword === hashedPassword) {
        // Login correto
        currentUser = 'authenticated';
        showMainScreen();
    } else {
        // Senha incorreta
        showMessage(messageEl, 'Senha incorreta. Tente novamente.', 'error');
    }

    document.getElementById('password-input').value = '';
}

function showLoginScreen() {
    document.getElementById('login-screen').classList.add('active');
    document.getElementById('main-screen').classList.remove('active');
}

function showMainScreen() {
    document.getElementById('login-screen').classList.remove('active');
    document.getElementById('main-screen').classList.add('active');
    loadClientsForSale();
    loadServicesForSale();
    updateDashboard();
    loadSettings();
}

// Sistema de navegação
function handleNavigation(target) {
    if (target === 'logout') {
        handleLogout();
        return;
    }

    // Atualizar botões
    document.querySelectorAll('.nav-button').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-target="${target}"]`).classList.add('active');

    // Mostrar conteúdo
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(target).classList.add('active');

    // Atualizar dados
    if (target === 'dashboard') {
        updateDashboard();
    } else if (target === 'sales') {
        loadClientsForSale();
        loadServicesForSale();
    } else if (target === 'clients') {
        loadClients();
    } else if (target === 'services') {
        loadServices();
    }
}

// Gerenciamento de vendas
function handleSaleSubmit(e) {
    e.preventDefault();
    
    const saleData = {
        id: Date.now(),
        date: document.getElementById('sale-date').value,
        client: document.getElementById('sale-client').value,
        service: document.getElementById('sale-service').value,
        value: parseFloat(document.getElementById('sale-value').value),
        observation: document.getElementById('sale-observation').value,
        timestamp: new Date().toISOString()
    };

    if (!saleData.date || !saleData.client || !saleData.service || !saleData.value) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }

    data.sales.push(saleData);
    saveData();
    updateDashboard();
    
    // Limpar formulário
    document.getElementById('sale-form').reset();
    document.getElementById('sale-date').value = new Date().toISOString().split('T')[0];
    
    alert('Venda lançada com sucesso!');
}

function loadClientsForSale() {
    const select = document.getElementById('sale-client');
    select.innerHTML = '<option value="">Selecione um cliente</option>';
    
    data.clients.forEach(client => {
        const option = document.createElement('option');
        option.value = client.name;
        option.textContent = client.name;
        select.appendChild(option);
    });

    // Data atual
    document.getElementById('sale-date').value = new Date().toISOString().split('T')[0];
}

function loadServicesForSale() {
    const select = document.getElementById('sale-service');
    select.innerHTML = '<option value="">Selecione um serviço</option>';
    
    data.services.forEach(service => {
        const option = document.createElement('option');
        option.value = service.name;
        option.textContent = `${service.name} - ${formatCurrency(service.price)}`;
        option.dataset.price = service.price;
        select.appendChild(option);
    });

    // Auto-preencher valor quando serviço for selecionado
    select.addEventListener('change', function() {
        const selectedOption = this.options[this.selectedIndex];
        if (selectedOption.dataset.price) {
            document.getElementById('sale-value').value = selectedOption.dataset.price;
        }
    });
}

// Gerenciamento de clientes
function showClientModal() {
    document.getElementById('client-modal').classList.add('active');
    document.getElementById('client-form').reset();
    document.getElementById('client-feedback').textContent = '';
}

function hideClientModal() {
    document.getElementById('client-modal').classList.remove('active');
}

function handleClientSubmit(e) {
    e.preventDefault();
    
    const clientData = {
        id: Date.now(),
        name: document.getElementById('client-name').value,
        phone: document.getElementById('client-phone').value,
        email: document.getElementById('client-email').value,
        observation: document.getElementById('client-observation').value,
        createdAt: new Date().toISOString()
    };

    if (!clientData.name) {
        showMessage(document.getElementById('client-feedback'), 'Nome é obrigatório.', 'error');
        return;
    }

    // Verificar duplicata
    if (data.clients.some(client => client.name.toLowerCase() === clientData.name.toLowerCase())) {
        showMessage(document.getElementById('client-feedback'), 'Cliente já cadastrado.', 'error');
        return;
    }

    data.clients.push(clientData);
    saveData();
    loadClients();
    
    showMessage(document.getElementById('client-feedback'), 'Cliente salvo com sucesso!', 'success');
    
    setTimeout(() => {
        hideClientModal();
    }, 1500);
}

function loadClients() {
    const clientList = document.getElementById('client-list');
    clientList.innerHTML = '';

    if (data.clients.length === 0) {
        clientList.innerHTML = '<p>Nenhum cliente cadastrado ainda.</p>';
        return;
    }

    data.clients.forEach(client => {
        const clientCard = document.createElement('div');
        clientCard.className = 'client-card';
        clientCard.innerHTML = `
            <h5>${client.name}</h5>
            <p><strong>Telefone:</strong> ${client.phone || 'Não informado'}</p>
            <p><strong>Email:</strong> ${client.email || 'Não informado'}</p>
            <p><strong>Observações:</strong> ${client.observation || 'Nenhuma'}</p>
        `;
        clientList.appendChild(clientCard);
    });
}

// Gerenciamento de serviços
function showServiceModal() {
    document.getElementById('service-modal').classList.add('active');
    document.getElementById('service-form').reset();
    document.getElementById('service-feedback').textContent = '';
}

function hideServiceModal() {
    document.getElementById('service-modal').classList.remove('active');
}

function handleServiceSubmit(e) {
    e.preventDefault();
    
    const serviceData = {
        id: Date.now(),
        name: document.getElementById('service-name').value,
        description: document.getElementById('service-description').value,
        price: parseFloat(document.getElementById('service-price').value) || 0,
        createdAt: new Date().toISOString()
    };

    if (!serviceData.name) {
        showMessage(document.getElementById('service-feedback'), 'Nome do serviço é obrigatório.', 'error');
        return;
    }

    // Verificar duplicata
    if (data.services.some(service => service.name.toLowerCase() === serviceData.name.toLowerCase())) {
        showMessage(document.getElementById('service-feedback'), 'Serviço já cadastrado.', 'error');
        return;
    }

    data.services.push(serviceData);
    saveData();
    loadServices();
    loadServicesForSale(); // Atualizar dropdown de vendas
    
    showMessage(document.getElementById('service-feedback'), 'Serviço salvo com sucesso!', 'success');
    
    setTimeout(() => {
        hideServiceModal();
    }, 1500);
}

function loadServices() {
    const serviceList = document.getElementById('service-list');
    serviceList.innerHTML = '';

    if (data.services.length === 0) {
        serviceList.innerHTML = '<p>Nenhum serviço cadastrado ainda.</p>';
        return;
    }

    data.services.forEach(service => {
        const serviceCard = document.createElement('div');
        serviceCard.className = 'service-card';
        serviceCard.innerHTML = `
            <button class="delete-service" onclick="deleteService(${service.id})" title="Excluir serviço">×</button>
            <h5>${service.name}</h5>
            <p><strong>Descrição:</strong> ${service.description || 'Não informada'}</p>
            <div class="service-price">${formatCurrency(service.price)}</div>
        `;
        serviceList.appendChild(serviceCard);
    });
}

function deleteService(serviceId) {
    if (confirm('Tem certeza que deseja excluir este serviço?')) {
        data.services = data.services.filter(service => service.id !== serviceId);
        saveData();
        loadServices();
        loadServicesForSale(); // Atualizar dropdown de vendas
    }
}

// Dashboard e KPIs
function updateDashboard() {
    updateKPIs();
    updateCharts();
    updateTopClients();
    updateRecentSales();
}

function updateKPIs() {
    const totalRevenue = data.sales.reduce((sum, sale) => sum + sale.value, 0);
    const totalSales = data.sales.length;
    const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;
    const totalClients = data.clients.length;

    document.getElementById('total-revenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('total-sales').textContent = totalSales;
    document.getElementById('average-ticket').textContent = formatCurrency(averageTicket);
    document.getElementById('total-clients').textContent = totalClients;
}

function updateCharts() {
    updateDailyRevenueChart();
    updateServiceProportionChart();
}

function updateDailyRevenueChart() {
    const ctx = document.getElementById('daily-revenue-chart').getContext('2d');
    
    // Agrupar vendas por data
    const dailyRevenue = {};
    data.sales.forEach(sale => {
        const date = sale.date;
        dailyRevenue[date] = (dailyRevenue[date] || 0) + sale.value;
    });

    // Últimos 7 dias
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        last7Days.push({
            date: dateStr,
            revenue: dailyRevenue[dateStr] || 0
        });
    }

    if (charts.dailyRevenue) {
        charts.dailyRevenue.destroy();
    }

    charts.dailyRevenue = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: last7Days.map(day => new Date(day.date).toLocaleDateString('pt-BR')),
            datasets: [{
                label: 'Receita Diária',
                data: last7Days.map(day => day.revenue),
                backgroundColor: 'rgba(59, 130, 246, 0.6)',
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#ffffff',
                        callback: function(value) {
                            return 'R$ ' + value.toLocaleString('pt-BR');
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });
}

function updateServiceProportionChart() {
    const ctx = document.getElementById('service-proportion-chart').getContext('2d');
    
    // Agrupar vendas por serviço
    const serviceCount = {};
    data.sales.forEach(sale => {
        serviceCount[sale.service] = (serviceCount[sale.service] || 0) + 1;
    });

    const services = Object.keys(serviceCount);
    const counts = Object.values(serviceCount);

    if (charts.serviceProportion) {
        charts.serviceProportion.destroy();
    }

    if (services.length === 0) {
        charts.serviceProportion = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Nenhuma venda'],
                datasets: [{
                    data: [1],
                    backgroundColor: ['rgba(124, 58, 237, 0.6)']
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff'
                        }
                    }
                }
            }
        });
        return;
    }

    charts.serviceProportion = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: services,
            datasets: [{
                data: counts,
                backgroundColor: [
                    'rgba(59, 130, 246, 0.6)',
                    'rgba(124, 58, 237, 0.6)',
                    'rgba(16, 185, 129, 0.6)',
                    'rgba(245, 158, 11, 0.6)',
                    'rgba(239, 68, 68, 0.6)'
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(124, 58, 237, 1)',
                    'rgba(16, 185, 129, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(239, 68, 68, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            }
        }
    });
}

function updateTopClients() {
    const clientRevenue = {};
    
    data.sales.forEach(sale => {
        clientRevenue[sale.client] = (clientRevenue[sale.client] || 0) + sale.value;
    });

    const topClients = Object.entries(clientRevenue)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3);

    const list = document.getElementById('top-clients-list');
    list.innerHTML = '';

    if (topClients.length === 0) {
        list.innerHTML = '<li>Nenhuma venda registrada ainda.</li>';
        return;
    }

    topClients.forEach(([client, revenue], index) => {
        const li = document.createElement('li');
        li.textContent = `${index + 1}. ${client} - ${formatCurrency(revenue)}`;
        list.appendChild(li);
    });
}

function updateRecentSales() {
    const tbody = document.querySelector('#recent-sales-table tbody');
    tbody.innerHTML = '';

    const recentSales = data.sales
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 5);

    if (recentSales.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">Nenhuma venda registrada ainda.</td></tr>';
        return;
    }

    recentSales.forEach(sale => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(sale.date).toLocaleDateString('pt-BR')}</td>
            <td>${sale.client}</td>
            <td>${sale.service}</td>
            <td>${formatCurrency(sale.value)}</td>
        `;
        tbody.appendChild(row);
    });
}

// Configurações
function loadSettings() {
    document.getElementById('company-name').value = data.settings.companyName;
    document.getElementById('default-package-price').value = data.settings.defaultPackagePrice;
    document.getElementById('default-image-price').value = data.settings.defaultImagePrice;
    document.getElementById('monthly-revenue-goal').value = data.settings.monthlyRevenueGoal;
    document.getElementById('monthly-sales-goal').value = data.settings.monthlySalesGoal;
}

function handleSettingsSubmit(e) {
    e.preventDefault();
    
    data.settings = {
        companyName: document.getElementById('company-name').value,
        defaultPackagePrice: parseFloat(document.getElementById('default-package-price').value) || 0,
        defaultImagePrice: parseFloat(document.getElementById('default-image-price').value) || 0,
        monthlyRevenueGoal: parseFloat(document.getElementById('monthly-revenue-goal').value) || 0,
        monthlySalesGoal: parseInt(document.getElementById('monthly-sales-goal').value) || 0
    };

    saveData();
    alert('Configurações salvas com sucesso!');
}

function handleClearData() {
    if (confirm('ATENÇÃO: Esta ação irá apagar TODOS os dados da empresa (clientes, vendas, configurações). Esta ação não pode ser desfeita. Deseja continuar?')) {
        if (confirm('Tem certeza absoluta? Todos os dados serão perdidos permanentemente.')) {
            localStorage.removeItem('brandlens_data');
            localStorage.removeItem('brandlens_password');
            alert('Todos os dados foram apagados. O sistema será reiniciado.');
            location.reload();
        }
    }
}

// Logoff
function handleLogout() {
    currentUser = null;
    showLoginScreen();
}

// Utilitários
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = type;
    element.style.display = 'block';
    
    // Auto-hide após 3 segundos para mensagens de erro
    if (type === 'error') {
        setTimeout(() => {
            element.style.display = 'none';
        }, 3000);
    }
}

// Persistência de dados
function saveData() {
    localStorage.setItem('brandlens_data', JSON.stringify(data));
}

function loadData() {
    const savedData = localStorage.getItem('brandlens_data');
    if (savedData) {
        data = { ...data, ...JSON.parse(savedData) };
    }
}

