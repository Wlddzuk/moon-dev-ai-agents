/**
 * VOLUME AGENT WEBAPP - CLIENT-SIDE LOGIC
 * Made by Moon Dev
 */

// State
let autoRefreshInterval = null;
let autoRefreshEnabled = false;

// DOM Elements
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const lastUpdateText = document.getElementById('last-update');
const refreshBtn = document.getElementById('refresh-btn');
const runCheckBtn = document.getElementById('run-check-btn');
const autoRefreshBtn = document.getElementById('auto-refresh-btn');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const aiAnalysisSection = document.getElementById('ai-analysis-section');
const signalsSection = document.getElementById('signals-section');
const dataSection = document.getElementById('data-section');
const aiConsensus = document.getElementById('ai-consensus');
const aiDetails = document.getElementById('ai-details');
const toggleAiDetails = document.getElementById('toggle-ai-details');
const marketSignals = document.getElementById('market-signals');
const volumeTableBody = document.getElementById('volume-table-body');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('Volume Agent Webapp initialized');
    checkStatus();
    loadLatestData();

    // Event listeners
    refreshBtn.addEventListener('click', loadLatestData);
    runCheckBtn.addEventListener('click', runFullCheck);
    autoRefreshBtn.addEventListener('click', toggleAutoRefresh);
    toggleAiDetails.addEventListener('click', toggleAiDetailsDisplay);
});

// API Functions
async function apiCall(endpoint, options = {}) {
    try {
        const response = await fetch(`/api/${endpoint}`, options);
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'API request failed');
        }
        return await response.json();
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        throw error;
    }
}

// Check system status
async function checkStatus() {
    try {
        const status = await apiCall('status');

        if (status.status === 'online') {
            statusIndicator.classList.add('online');
            statusText.textContent = 'Online';

            if (status.last_update) {
                lastUpdateText.textContent = `Last Update: ${status.last_update}`;
            }
        } else {
            statusIndicator.classList.add('offline');
            statusText.textContent = 'Offline';
        }
    } catch (error) {
        statusIndicator.classList.add('offline');
        statusText.textContent = 'Error';
        showError('Failed to check system status');
    }
}

// Load latest snapshot data
async function loadLatestData() {
    showLoading(true);
    hideError();
    disableButtons(true);

    try {
        // Load current data
        const data = await apiCall('current');

        // Display data
        renderVolumeTable(data.data);
        renderMarketSignals(data.data);

        // Try to load AI analysis
        try {
            const analysis = await apiCall('analysis');
            renderAIAnalysis(analysis);
        } catch (error) {
            console.log('No AI analysis available yet');
            aiAnalysisSection.classList.add('hidden');
        }

        // Update status
        lastUpdateText.textContent = `Last Update: ${new Date().toLocaleString()}`;

    } catch (error) {
        showError(`Failed to load data: ${error.message}`);
    } finally {
        showLoading(false);
        disableButtons(false);
    }
}

// Run full check with AI analysis
async function runFullCheck() {
    showLoading(true);
    hideError();
    disableButtons(true);

    runCheckBtn.textContent = '⏳ Running analysis...';

    try {
        const result = await apiCall('run-check', {
            method: 'POST'
        });

        // Display data
        renderVolumeTable(result.data);
        renderMarketSignals(result.data);
        renderAIAnalysis(result.analysis);

        // Update status
        lastUpdateText.textContent = `Last Update: ${new Date().toLocaleString()}`;

        showSuccess('Full check completed successfully!');

    } catch (error) {
        showError(`Failed to run check: ${error.message}`);
    } finally {
        showLoading(false);
        disableButtons(false);
        runCheckBtn.textContent = '🤖 Run Full Check + AI Analysis';
    }
}

// Toggle auto-refresh
function toggleAutoRefresh() {
    autoRefreshEnabled = !autoRefreshEnabled;

    if (autoRefreshEnabled) {
        autoRefreshBtn.textContent = '⏰ Auto-Refresh: ON';
        autoRefreshBtn.classList.remove('btn-secondary');
        autoRefreshBtn.classList.add('btn-success');

        // Refresh every 5 minutes
        autoRefreshInterval = setInterval(loadLatestData, 5 * 60 * 1000);
    } else {
        autoRefreshBtn.textContent = '⏰ Auto-Refresh: OFF';
        autoRefreshBtn.classList.remove('btn-success');
        autoRefreshBtn.classList.add('btn-secondary');

        if (autoRefreshInterval) {
            clearInterval(autoRefreshInterval);
            autoRefreshInterval = null;
        }
    }
}

// Toggle AI details display
function toggleAiDetailsDisplay() {
    const isHidden = aiDetails.classList.contains('hidden');

    if (isHidden) {
        aiDetails.classList.remove('hidden');
        toggleAiDetails.textContent = 'Hide Details';
    } else {
        aiDetails.classList.add('hidden');
        toggleAiDetails.textContent = 'Show Details';
    }
}

// Render volume table
function renderVolumeTable(data) {
    volumeTableBody.innerHTML = '';

    data.forEach(item => {
        const row = document.createElement('tr');

        // Add class for new entries
        if (item.is_new_entry) {
            row.classList.add('new-entry');
        }

        // Rank
        const rankCell = document.createElement('td');
        rankCell.textContent = item.rank;
        row.appendChild(rankCell);

        // Symbol
        const symbolCell = document.createElement('td');
        symbolCell.innerHTML = `<strong>${item.symbol}</strong>`;
        row.appendChild(symbolCell);

        // Price
        const priceCell = document.createElement('td');
        priceCell.textContent = formatPrice(item.price);
        row.appendChild(priceCell);

        // Volume
        const volumeCell = document.createElement('td');
        volumeCell.textContent = item.volume_formatted;
        row.appendChild(volumeCell);

        // 4H Volume Change
        const vol4hCell = document.createElement('td');
        if (item.volume_change_4h !== null) {
            vol4hCell.textContent = formatPercent(item.volume_change_4h);
            vol4hCell.className = getChangeClass(item.volume_change_4h);
        } else {
            vol4hCell.textContent = 'NEW';
            vol4hCell.className = 'neutral';
        }
        row.appendChild(vol4hCell);

        // 24H Volume Change
        const vol24hCell = document.createElement('td');
        if (item.volume_change_24h !== null) {
            vol24hCell.textContent = formatPercent(item.volume_change_24h);
            vol24hCell.className = getChangeClass(item.volume_change_24h);
        } else {
            vol24hCell.textContent = 'N/A';
            vol24hCell.className = 'neutral';
        }
        row.appendChild(vol24hCell);

        // 24H Price Change
        const price24hCell = document.createElement('td');
        price24hCell.textContent = formatPercent(item.change_24h);
        price24hCell.className = getChangeClass(item.change_24h);
        row.appendChild(price24hCell);

        // Rank Change
        const rankChangeCell = document.createElement('td');
        if (item.rank_change_4h !== null) {
            if (item.rank_change_4h > 0) {
                rankChangeCell.textContent = `↑ +${item.rank_change_4h}`;
                rankChangeCell.className = 'positive';
            } else if (item.rank_change_4h < 0) {
                rankChangeCell.textContent = `↓ ${item.rank_change_4h}`;
                rankChangeCell.className = 'negative';
            } else {
                rankChangeCell.textContent = '→ 0';
                rankChangeCell.className = 'neutral';
            }
        } else {
            rankChangeCell.textContent = 'NEW';
            rankChangeCell.className = 'neutral';
        }
        row.appendChild(rankChangeCell);

        // Funding
        const fundingCell = document.createElement('td');
        fundingCell.textContent = formatPercent(item.funding_rate, 4);
        fundingCell.className = item.funding_rate > 0.01 ? 'positive' : item.funding_rate < -0.01 ? 'negative' : 'neutral';
        row.appendChild(fundingCell);

        // Open Interest
        const oiCell = document.createElement('td');
        oiCell.textContent = formatVolume(item.open_interest);
        row.appendChild(oiCell);

        // Signals
        const signalsCell = document.createElement('td');
        signalsCell.innerHTML = generateSignals(item);
        row.appendChild(signalsCell);

        volumeTableBody.appendChild(row);
    });

    // Show section
    dataSection.classList.remove('hidden');
}

// Generate signal badges
function generateSignals(item) {
    const signals = [];

    if (item.is_new_entry) {
        signals.push('<span class="badge badge-new">🆕 NEW</span>');
    }

    if (item.volume_change_4h && item.volume_change_4h > 50) {
        signals.push('<span class="badge badge-volume">🔥 VOL+50%</span>');
    } else if (item.volume_change_4h && item.volume_change_4h > 20) {
        signals.push('<span class="badge badge-volume">📈 VOL+20%</span>');
    }

    if (item.rank_change_4h && item.rank_change_4h >= 3) {
        signals.push('<span class="badge badge-climb">⬆️ CLIMB+3</span>');
    }

    if (item.change_24h > 30) {
        signals.push('<span class="badge badge-pump">🚀 PUMP+30%</span>');
    } else if (item.change_24h > 15) {
        signals.push('<span class="badge badge-pump">💚 PUMP+15%</span>');
    }

    return signals.length > 0 ? signals.join(' ') : '─';
}

// Render market signals summary
function renderMarketSignals(data) {
    marketSignals.innerHTML = '';

    const newEntries = data.filter(d => d.is_new_entry);
    const bigMovers = data.filter(d => d.change_24h > 20);
    const volAccelerators = data.filter(d => d.volume_change_4h && d.volume_change_4h > 50);
    const climbers = data.filter(d => d.rank_change_4h && d.rank_change_4h >= 3);

    if (newEntries.length > 0) {
        const card = createSignalCard('🆕 New Entries', newEntries.map(d => d.symbol).join(', '), 'new');
        marketSignals.appendChild(card);
    }

    if (bigMovers.length > 0) {
        const symbols = bigMovers.map(d => `${d.symbol} (${formatPercent(d.change_24h)})`).join(', ');
        const card = createSignalCard('🚀 Big Movers (>20%)', symbols, 'pump');
        marketSignals.appendChild(card);
    }

    if (volAccelerators.length > 0) {
        const symbols = volAccelerators.map(d => `${d.symbol} (${formatPercent(d.volume_change_4h)})`).join(', ');
        const card = createSignalCard('🔥 Volume Accelerators (>50%)', symbols, 'volume');
        marketSignals.appendChild(card);
    }

    if (climbers.length > 0) {
        const symbols = climbers.map(d => `${d.symbol} (↑${d.rank_change_4h})`).join(', ');
        const card = createSignalCard('⬆️ Rank Climbers (+3)', symbols, 'pump');
        marketSignals.appendChild(card);
    }

    if (newEntries.length === 0 && bigMovers.length === 0 && volAccelerators.length === 0 && climbers.length === 0) {
        marketSignals.innerHTML = '<p class="neutral">✅ Market steady - no major signals detected</p>';
    }

    signalsSection.classList.remove('hidden');
}

// Create signal card
function createSignalCard(title, symbols, type) {
    const card = document.createElement('div');
    card.className = `signal-card ${type}`;

    const titleEl = document.createElement('h4');
    titleEl.textContent = title;
    card.appendChild(titleEl);

    const symbolsEl = document.createElement('div');
    symbolsEl.className = 'symbols';
    symbolsEl.textContent = symbols;
    card.appendChild(symbolsEl);

    return card;
}

// Render AI analysis
function renderAIAnalysis(analysis) {
    // Render consensus
    if (analysis.consensus_summary) {
        aiConsensus.innerHTML = `
            <h3>🎯 Consensus Recommendation</h3>
            <p>${analysis.consensus_summary}</p>
        `;
    }

    // Render individual responses
    aiDetails.innerHTML = '';

    if (analysis.responses) {
        const sortedResponses = Object.entries(analysis.responses)
            .filter(([_, data]) => data.success)
            .sort((a, b) => (a[1].response_time || 999) - (b[1].response_time || 999));

        sortedResponses.forEach(([provider, data], index) => {
            const responseDiv = document.createElement('div');
            responseDiv.className = 'ai-response';

            const providerName = provider.replace('_', ' ').toUpperCase();
            const aiLabel = analysis.model_mapping ? analysis.model_mapping[`AI ${index + 1}`] : '';

            responseDiv.innerHTML = `
                <h4>${aiLabel ? `AI ${index + 1}: ` : ''}${providerName}</h4>
                <div class="response-meta">Response Time: ${data.response_time.toFixed(2)}s</div>
                <p>${data.response}</p>
            `;

            aiDetails.appendChild(responseDiv);
        });
    }

    // Show metadata
    if (analysis.metadata) {
        const metaDiv = document.createElement('div');
        metaDiv.className = 'ai-response';
        metaDiv.innerHTML = `
            <h4>📊 Swarm Stats</h4>
            <p>✅ Successful Responses: ${analysis.metadata.successful_responses}/${analysis.metadata.total_models}</p>
            <p>⏱️ Total Analysis Time: ${analysis.metadata.total_time.toFixed(2)}s</p>
        `;
        aiDetails.appendChild(metaDiv);
    }

    aiAnalysisSection.classList.remove('hidden');
}

// UI Helper Functions
function showLoading(show) {
    if (show) {
        loading.classList.remove('hidden');
    } else {
        loading.classList.add('hidden');
    }
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function showSuccess(message) {
    // Could implement a toast notification here
    console.log('Success:', message);
}

function disableButtons(disabled) {
    refreshBtn.disabled = disabled;
    runCheckBtn.disabled = disabled;
}

// Formatting Functions
function formatPrice(price) {
    if (price < 1) {
        return `$${price.toFixed(6)}`;
    } else if (price < 10) {
        return `$${price.toFixed(4)}`;
    } else {
        return `$${price.toFixed(2)}`;
    }
}

function formatPercent(value, decimals = 2) {
    if (value === null || value === undefined) {
        return 'N/A';
    }

    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(decimals)}%`;
}

function formatVolume(volume) {
    if (volume >= 1_000_000_000) {
        return `$${(volume / 1_000_000_000).toFixed(2)}B`;
    } else if (volume >= 1_000_000) {
        return `$${(volume / 1_000_000).toFixed(2)}M`;
    } else {
        return `$${(volume / 1_000).toFixed(2)}K`;
    }
}

function getChangeClass(value) {
    if (value === null || value === undefined) {
        return 'neutral';
    }
    return value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral';
}
