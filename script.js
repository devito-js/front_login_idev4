// Configurações da API
const API_BASE_URL = 'http://localhost:3000';

// Estado da aplicação
let currentUser = null;
let corredores = [];
let currentEditingCorredor = null;

// Elementos DOM
const loginContainer = document.getElementById('loginContainer');
const dashboard = document.getElementById('dashboard');
const loading = document.getElementById('loading');

// === INICIALIZAÇÃO ===
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Verificar se usuário já está logado
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showLogin();
    }
}

function setupEventListeners() {
    // Login/Register
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('showRegister').addEventListener('click', showRegisterForm);
    document.getElementById('showLogin').addEventListener('click', showLoginForm);
    
    // Dashboard
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const section = e.target.getAttribute('data-section');
            showSection(section);
        });
    });
    
    // Corredores
    document.getElementById('addCorredorBtn').addEventListener('click', () => openCorredorModal());
    document.getElementById('corredorForm').addEventListener('submit', handleCorredorSubmit);
    document.getElementById('closeModal').addEventListener('click', closeCorredorModal);
    document.getElementById('cancelBtn').addEventListener('click', closeCorredorModal);
    
    // Voltas
    document.getElementById('voltaForm').addEventListener('submit', handleVoltaSubmit);
    
    // Modal overlay click
    document.getElementById('corredorModal').addEventListener('click', (e) => {
        if (e.target.id === 'corredorModal') {
            closeCorredorModal();
        }
    });
}

// === AUTENTICAÇÃO ===
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, senha })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showToast('Login realizado com sucesso!', 'success');
            showDashboard();
        } else {
            showToast(data.error || 'Erro ao fazer login', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro de conexão com o servidor', 'error');
    } finally {
        showLoading(false);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const nome = document.getElementById('regNome').value;
    const email = document.getElementById('regEmail').value;
    const senha = document.getElementById('regSenha').value;
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nome, email, senha })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast('Usuário registrado com sucesso!', 'success');
            showLoginForm();
            document.getElementById('email').value = email;
        } else {
            showToast(data.error || 'Erro ao registrar usuário', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro de conexão com o servidor', 'error');
    } finally {
        showLoading(false);
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
    showToast('Logout realizado com sucesso!', 'info');
}

// === NAVEGAÇÃO ===
function showLogin() {
    loginContainer.style.display = 'flex';
    dashboard.style.display = 'none';
}

function showDashboard() {
    loginContainer.style.display = 'none';
    dashboard.style.display = 'flex';
    
    if (currentUser) {
        document.getElementById('userWelcome').textContent = `Bem-vindo, ${currentUser.nome}!`;
    }
    
    // Carregar dados iniciais
    loadCorredores();
    loadRanking();
    showSection('corredores');
}

function showLoginForm() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
}

function showRegisterForm() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
}

function showSection(sectionName) {
    // Remover classe active de todas as seções
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Ativar seção atual
    document.getElementById(`${sectionName}-section`).classList.add('active');
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
    
    // Carregar dados específicos da seção
    switch(sectionName) {
        case 'corredores':
            stopAutoRefresh();
            loadCorredores();
            break;
        case 'voltas':
            stopAutoRefresh();
            loadCorredoresForSelect();
            loadVoltasRecentes();
            break;
        case 'ranking':
            loadRanking();
            startAutoRefresh();
            break;
        default:
            stopAutoRefresh();
    }
}

// === CORREDORES ===
async function loadCorredores() {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/corredores`);
        const data = await response.json();
        
        if (response.ok) {
            corredores = data;
            renderCorredores();
        } else {
            showToast('Erro ao carregar corredores', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro de conexão com o servidor', 'error');
    } finally {
        showLoading(false);
    }
}

function renderCorredores() {
    const grid = document.getElementById('corredoresGrid');
    
    if (corredores.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #aaa;">
                <i class="fas fa-users" style="font-size: 3rem; margin-bottom: 20px; display: block;"></i>
                <p>Nenhum corredor cadastrado ainda.</p>
                <p>Clique em "Novo Corredor" para começar!</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = corredores.map(corredor => `
        <div class="corredor-card">
            <div class="corredor-info">
                <h3><i class="fas fa-user-circle"></i> ${corredor.nome}</h3>
                <p><i class="fas fa-graduation-cap"></i> Turma: ${corredor.turma}</p>
            </div>
            <div class="corredor-actions">
                <button class="btn-edit" onclick="editCorredor(${corredor.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-delete" onclick="deleteCorredor(${corredor.id})">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </div>
        </div>
    `).join('');
}

function openCorredorModal(corredor = null) {
    const modal = document.getElementById('corredorModal');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('corredorForm');
    
    if (corredor) {
        title.textContent = 'Editar Corredor';
        document.getElementById('corredorId').value = corredor.id;
        document.getElementById('corredorNome').value = corredor.nome;
        document.getElementById('corredorTurma').value = corredor.turma;
        currentEditingCorredor = corredor;
    } else {
        title.textContent = 'Adicionar Corredor';
        form.reset();
        document.getElementById('corredorId').value = '';
        currentEditingCorredor = null;
    }
    
    modal.classList.add('active');
}

function closeCorredorModal() {
    document.getElementById('corredorModal').classList.remove('active');
    currentEditingCorredor = null;
}

async function handleCorredorSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('corredorId').value;
    const nome = document.getElementById('corredorNome').value;
    const turma = document.getElementById('corredorTurma').value;
    
    showLoading(true);
    
    try {
        const url = id ? `${API_BASE_URL}/corredores/edit/${id}` : `${API_BASE_URL}/corredores/create`;
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nome, turma })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast(id ? 'Corredor atualizado com sucesso!' : 'Corredor criado com sucesso!', 'success');
            closeCorredorModal();
            loadCorredores();
        } else {
            showToast(data.error || 'Erro ao salvar corredor', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro de conexão com o servidor', 'error');
    } finally {
        showLoading(false);
    }
}

function editCorredor(id) {
    const corredor = corredores.find(c => c.id === id);
    if (corredor) {
        openCorredorModal(corredor);
    }
}

async function deleteCorredor(id) {
    const corredor = corredores.find(c => c.id === id);
    
    if (!confirm(`Tem certeza que deseja excluir o corredor "${corredor.nome}"?`)) {
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/corredores/delete/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast('Corredor excluído com sucesso!', 'success');
            loadCorredores();
        } else {
            showToast(data.error || 'Erro ao excluir corredor', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro de conexão com o servidor', 'error');
    } finally {
        showLoading(false);
    }
}

// === VOLTAS ===
async function loadCorredoresForSelect() {
    try {
        const response = await fetch(`${API_BASE_URL}/corredores`);
        const data = await response.json();
        
        if (response.ok) {
            const select = document.getElementById('corredorSelect');
            select.innerHTML = '<option value="">Selecione um corredor</option>';
            
            data.forEach(corredor => {
                select.innerHTML += `<option value="${corredor.id}">${corredor.nome} (${corredor.turma})</option>`;
            });
        }
    } catch (error) {
        console.error('Erro:', error);
    }
}

async function handleVoltaSubmit(e) {
    e.preventDefault();
    
    const corredorId = document.getElementById('corredorSelect').value;
    const tempo = parseFloat(document.getElementById('tempoVolta').value);
    
    if (!corredorId) {
        showToast('Selecione um corredor', 'error');
        return;
    }
    
    if (tempo <= 0) {
        showToast('Informe um tempo válido', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/corredores/${corredorId}/volta`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ tempo })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast('Volta registrada com sucesso!', 'success');
            document.getElementById('voltaForm').reset();
            loadVoltasRecentes();
        } else {
            showToast(data.error || 'Erro ao registrar volta', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro de conexão com o servidor', 'error');
    } finally {
        showLoading(false);
    }
}

async function loadVoltasRecentes() {
    try {
        const response = await fetch(`${API_BASE_URL}/corredores/voltas/recentes`);
        const data = await response.json();
        const voltasList = document.getElementById('voltasRecentesList');
        if (response.ok && data.length > 0) {
            voltasList.innerHTML = data.map(v => `
                <div class="volta-item">
                    <strong>${v.corredor_nome} (${v.turma})</strong> - Tempo: <span class="volta-tempo">${v.tempo}s</span> <span class="volta-data">[${new Date(v.data).toLocaleString('pt-BR')}]</span>
                </div>
            `).join('');
        } else {
            voltasList.innerHTML = `
                <div style="text-align: center; padding: 20px; color: #aaa;">
                    <i class="fas fa-stopwatch" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>
                    <p>Nenhuma volta registrada ainda</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Erro:', error);
    }
}

// === RANKING ===
async function loadRanking() {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/corredores/ranking/melhores-tempos`);
        const data = await response.json();
        
        if (response.ok) {
            renderRanking(data);
        } else {
            showToast('Erro ao carregar ranking', 'error');
        }
    } catch (error) {
        console.error('Erro:', error);
        showToast('Erro de conexão com o servidor', 'error');
    } finally {
        showLoading(false);
    }
}

function renderRanking(ranking) {
    // Renderizar pódio
    renderPodium(ranking.slice(0, 3));
    
    // Renderizar tabela completa
    renderRankingTable(ranking);
}

function renderPodium(topThree) {
    const podium = document.getElementById('podium');
    
    if (topThree.length === 0) {
        podium.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #aaa;">
                <i class="fas fa-trophy" style="font-size: 3rem; margin-bottom: 20px; display: block;"></i>
                <p>Nenhuma volta registrada ainda</p>
            </div>
        `;
        return;
    }
    
    // Reorganizar para mostrar 2º, 1º, 3º
    const positions = [
        topThree[1] || null, // 2º lugar
        topThree[0] || null, // 1º lugar  
        topThree[2] || null  // 3º lugar
    ];
    
    const positionClasses = ['second', 'first', 'third'];
    const positionNumbers = ['2º', '1º', '3º'];
    
    podium.innerHTML = positions.map((corredor, index) => {
        if (!corredor) return '';
        
        return `
            <div class="podium-position ${positionClasses[index]}">
                <div class="podium-number">${positionNumbers[index]}</div>
                <div class="podium-name">${corredor.nome}</div>
                <div class="podium-turma">${corredor.turma}</div>
                <div class="podium-time">${corredor.melhor_tempo ? formatTime(corredor.melhor_tempo) : 'N/A'}</div>
            </div>
        `;
    }).join('');
}

function renderRankingTable(ranking) {
    const tbody = document.getElementById('rankingTableBody');
    
    if (ranking.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 40px; color: #aaa;">
                    Nenhum dado de ranking disponível
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = ranking.map((corredor, index) => {
        const position = index + 1;
        const positionClass = position <= 3 ? `position-${position}` : '';
        
        return `
            <tr>
                <td class="${positionClass}">${position}º</td>
                <td>${corredor.nome}</td>
                <td>${corredor.turma}</td>
                <td class="${positionClass}">${corredor.melhor_tempo ? formatTime(corredor.melhor_tempo) : 'N/A'}</td>
                <td>${corredor.total_voltas || 0}</td>
            </tr>
        `;
    }).join('');
}

// === UTILIDADES ===
function formatTime(seconds) {
    if (!seconds) return 'N/A';
    
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);
    
    if (mins > 0) {
        return `${mins}:${secs.padStart(5, '0')}`;
    } else {
        return `${secs}s`;
    }
}

function showLoading(show) {
    loading.style.display = show ? 'flex' : 'none';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    container.appendChild(toast);
    
    // Remover após 4 segundos
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            container.removeChild(toast);
        }, 300);
    }, 4000);
}

// === EVENTOS GLOBAIS ===
// Fechar modal com ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCorredorModal();
    }
});

// Animação de entrada das cards
function animateCards() {
    const cards = document.querySelectorAll('.corredor-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// === FUNCIONALIDADES EXTRAS ===

// Verificar status da API
async function checkApiStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/corredores`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const statusElement = document.getElementById('apiStatus');
        if (statusElement) {
            if (response.ok) {
                statusElement.innerHTML = '<span class="status-indicator status-online"></span>API Online';
                statusElement.className = 'api-status online';
            } else {
                statusElement.innerHTML = '<span class="status-indicator status-offline"></span>API Offline';
                statusElement.className = 'api-status offline';
            }
        }
    } catch (error) {
        const statusElement = document.getElementById('apiStatus');
        if (statusElement) {
            statusElement.innerHTML = '<span class="status-indicator status-offline"></span>Sem Conexão';
            statusElement.className = 'api-status offline';
        }
    }
}

// Auto-refresh do ranking a cada 30 segundos
let autoRefreshInterval;

function startAutoRefresh() {
    stopAutoRefresh();
    autoRefreshInterval = setInterval(() => {
        if (document.querySelector('[data-section="ranking"]').classList.contains('active')) {
            loadRanking();
        }
    }, 5000); // 5 segundos
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

// Validação em tempo real
function setupRealTimeValidation() {
    const tempoInput = document.getElementById('tempoVolta');
    if (tempoInput) {
        tempoInput.addEventListener('input', (e) => {
            const valor = parseFloat(e.target.value);
            
            // Remove classes anteriores
            e.target.classList.remove('valid', 'invalid');
            
            if (valor > 0 && valor < 300) { // Tempo razoável (0-5 minutos)
                e.target.classList.add('valid');
            } else if (e.target.value !== '') {
                e.target.classList.add('invalid');
            }
        });
    }
}

// Salvar rascunho de corredor
function saveCorredorDraft() {
    const nome = document.getElementById('corredorNome').value;
    const turma = document.getElementById('corredorTurma').value;
    
    if (nome || turma) {
        const draft = { nome, turma, timestamp: Date.now() };
        localStorage.setItem('corredorDraft', JSON.stringify(draft));
    }
}

function loadCorredorDraft() {
    const draft = localStorage.getItem('corredorDraft');
    if (draft) {
        const data = JSON.parse(draft);
        
        // Só carregar se for recente (últimas 24h)
        if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
            document.getElementById('corredorNome').value = data.nome || '';
            document.getElementById('corredorTurma').value = data.turma || '';
        } else {
            localStorage.removeItem('corredorDraft');
        }
    }
}

// Busca em tempo real de corredores
function setupSearch() {
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Buscar corredor...';
    searchInput.className = 'search-input';
    searchInput.style.cssText = `
        width: 300px;
        padding: 10px 15px;
        background: rgba(40, 40, 40, 0.8);
        border: 1px solid rgba(255, 30, 0, 0.3);
        border-radius: 8px;
        color: #ffffff;
        font-size: 1rem;
        margin-bottom: 20px;
    `;
    
    const corredoresSection = document.getElementById('corredores-section');
    const sectionHeader = corredoresSection.querySelector('.section-header');
    sectionHeader.appendChild(searchInput);
    
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        filterCorredores(searchTerm);
    });
}

function filterCorredores(searchTerm) {
    const filteredCorredores = corredores.filter(corredor => 
        corredor.nome.toLowerCase().includes(searchTerm) ||
        corredor.turma.toLowerCase().includes(searchTerm)
    );
    
    const grid = document.getElementById('corredoresGrid');
    
    if (filteredCorredores.length === 0 && searchTerm !== '') {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #aaa;">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 20px; display: block;"></i>
                <p>Nenhum corredor encontrado para "${searchTerm}"</p>
            </div>
        `;
        return;
    }
    
    // Re-renderizar com dados filtrados
    const tempCorredores = corredores;
    corredores = filteredCorredores;
    renderCorredores();
    corredores = tempCorredores;
}

// Estatísticas extras
function addStatsToRanking(ranking) {
    const statsContainer = document.createElement('div');
    statsContainer.className = 'stats-container';
    statsContainer.style.cssText = `
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 20px;
        margin-bottom: 30px;
    `;
    
    const totalCorredores = ranking.length;
    const corredoresComTempo = ranking.filter(r => r.melhor_tempo).length;
    const melhorTempo = ranking[0]?.melhor_tempo;
    const tempoMedio = ranking
        .filter(r => r.melhor_tempo)
        .reduce((acc, r) => acc + parseFloat(r.melhor_tempo), 0) / corredoresComTempo || 0;
    
    const stats = [
        { label: 'Total de Pilotos', value: totalCorredores, icon: 'fas fa-users' },
        { label: 'Com Tempos', value: corredoresComTempo, icon: 'fas fa-stopwatch' },
        { label: 'Melhor Tempo', value: melhorTempo ? formatTime(melhorTempo) : 'N/A', icon: 'fas fa-trophy' },
        { label: 'Tempo Médio', value: formatTime(tempoMedio), icon: 'fas fa-chart-line' }
    ];
    
    statsContainer.innerHTML = stats.map(stat => `
        <div class="stat-card" style="
            background: rgba(30, 30, 30, 0.8);
            border: 1px solid rgba(255, 30, 0, 0.2);
            border-radius: 10px;
            padding: 20px;
            text-align: center;
        ">
            <i class="${stat.icon}" style="font-size: 2rem; color: #ff1e00; margin-bottom: 10px;"></i>
            <h3 style="color: #ffffff; margin-bottom: 5px;">${stat.value}</h3>
            <p style="color: #aaa; font-size: 0.9rem;">${stat.label}</p>
        </div>
    `).join('');
    
    const rankingContainer = document.querySelector('.ranking-container');
    const existingStats = rankingContainer.querySelector('.stats-container');
    if (existingStats) {
        existingStats.remove();
    }
    rankingContainer.insertBefore(statsContainer, rankingContainer.firstChild);
}

// Melhorar a função renderRanking
function renderRanking(ranking) {
    // Adicionar estatísticas
    addStatsToRanking(ranking);
    
    // Renderizar pódio
    renderPodium(ranking.slice(0, 3));
    
    // Renderizar tabela completa
    renderRankingTable(ranking);
}

// Atalhos de teclado
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl + N = Novo corredor
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            if (document.querySelector('[data-section="corredores"]').classList.contains('active')) {
                openCorredorModal();
            }
        }
        
        // Esc = Fechar modal
        if (e.key === 'Escape') {
            closeCorredorModal();
        }
        
        // Ctrl + 1,2,3 = Mudar seções
        if (e.ctrlKey && ['1', '2', '3'].includes(e.key)) {
            e.preventDefault();
            const sections = ['corredores', 'voltas', 'ranking'];
            showSection(sections[parseInt(e.key) - 1]);
        }
    });
}

// Inicialização aprimorada
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    setupRealTimeValidation();
    setupSearch();
    setupKeyboardShortcuts();
    checkApiStatus();
    
    // Verificar API status a cada 60 segundos
    setInterval(checkApiStatus, 60000);
});

// Iniciar auto-refresh quando mostrar dashboard
function showDashboard() {
    loginContainer.style.display = 'none';
    dashboard.style.display = 'flex';
    
    if (currentUser) {
        document.getElementById('userWelcome').textContent = `Bem-vindo, ${currentUser.nome}!`;
    }
    
    // Carregar dados iniciais
    loadCorredores();
    loadRanking();
    showSection('corredores');
    
    // Iniciar auto-refresh
    startAutoRefresh();
}

// Parar auto-refresh no logout
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    stopAutoRefresh();
    showLogin();
    showToast('Logout realizado com sucesso!', 'info');
}

// Melhorar experiência do modal
function openCorredorModal(corredor = null) {
    const modal = document.getElementById('corredorModal');
    const title = document.getElementById('modalTitle');
    const form = document.getElementById('corredorForm');
    
    if (corredor) {
        title.textContent = 'Editar Corredor';
        document.getElementById('corredorId').value = corredor.id;
        document.getElementById('corredorNome').value = corredor.nome;
        document.getElementById('corredorTurma').value = corredor.turma;
        currentEditingCorredor = corredor;
    } else {
        title.textContent = 'Adicionar Corredor';
        form.reset();
        document.getElementById('corredorId').value = '';
        currentEditingCorredor = null;
        
        // Carregar rascunho se existir
        loadCorredorDraft();
    }
    
    modal.classList.add('active');
    
    // Foco no primeiro campo
    setTimeout(() => {
        document.getElementById('corredorNome').focus();
    }, 100);
    
    // Salvar rascunho enquanto digita
    document.getElementById('corredorNome').addEventListener('input', saveCorredorDraft);
    document.getElementById('corredorTurma').addEventListener('input', saveCorredorDraft);
}

// Limpar rascunho ao fechar modal
function closeCorredorModal() {
    document.getElementById('corredorModal').classList.remove('active');
    currentEditingCorredor = null;
    
    // Limpar rascunho apenas se não estiver editando
    if (!currentEditingCorredor) {
        localStorage.removeItem('corredorDraft');
    }
}