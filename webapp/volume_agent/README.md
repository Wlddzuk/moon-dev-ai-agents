# Volume Agent WebApp

**Made by Moon Dev**

A modern web interface for the Hyperliquid Volume Agent - monitor top 15 altcoins by volume, track volume acceleration, and get AI swarm trading recommendations.

![Volume Agent](https://img.shields.io/badge/Status-Active-success)
![Python](https://img.shields.io/badge/Python-3.8+-blue)
![Flask](https://img.shields.io/badge/Flask-3.0-green)

## Features

### 🎯 Real-Time Volume Monitoring
- Track top 15 Hyperliquid altcoins by 24H volume
- 4-hour and 24-hour volume change tracking
- Rank movement detection (which coins are climbing?)
- Price changes and funding rates
- New entry detection (coins entering top 15)

### 🤖 AI Swarm Analysis
- Multi-model AI consensus on best trading opportunities
- Detailed analysis from Claude, GPT-4, DeepSeek, Groq, and Gemini
- Response time tracking for each AI model
- Consensus-based recommendations

### 📊 Trading Signals
- Volume acceleration alerts (>50% and >20%)
- Price pump detection (>30% and >15%)
- Rank climbing patterns (+3 spots or more)
- New entry notifications

### 🌐 Web Interface
- Modern dark theme optimized for traders
- Real-time data updates
- Auto-refresh mode (every 5 minutes)
- Mobile responsive design
- No installation required - just open in browser

## Installation

### Prerequisites

1. **Moon Dev AI Agents** repository installed
2. **Python 3.8+** with conda environment `tflow` activated
3. **All project dependencies** from main `requirements.txt`

### Setup

1. Navigate to the webapp directory:
```bash
cd webapp/volume_agent
```

2. Install webapp-specific dependencies:
```bash
pip install -r requirements.txt
```

3. Ensure you have API keys configured in the main project's `.env`:
```bash
# Required for Hyperliquid data
BIRDEYE_API_KEY=your_key_here
MOONDEV_API_KEY=your_key_here

# Required for AI swarm analysis
ANTHROPIC_KEY=your_key_here
OPENAI_KEY=your_key_here
DEEPSEEK_KEY=your_key_here
GROQ_API_KEY=your_key_here
GEMINI_KEY=your_key_here
```

## Usage

### Starting the WebApp

From the `webapp/volume_agent` directory:

```bash
python app.py
```

The webapp will start on `http://localhost:5000`

### Accessing the Interface

Open your browser and navigate to:
```
http://localhost:5000
```

### Using the Interface

#### Main Dashboard
- **Refresh Data**: Loads latest snapshot from database (instant)
- **Run Full Check + AI Analysis**: Fetches fresh data from Hyperliquid and runs AI swarm analysis (30-60 seconds)
- **Auto-Refresh**: Automatically refreshes data every 5 minutes

#### Volume Table
- View all 15 top altcoins with comprehensive metrics
- Color-coded positive (green) and negative (red) changes
- Trading signal badges for quick scanning
- New entries highlighted

#### Market Signals
- Quick summary of important market movements
- New entries, big movers, volume accelerators, rank climbers

#### AI Swarm Analysis
- Consensus recommendation from all AI models
- Individual recommendations with response times
- Toggle details view for full analysis

## API Endpoints

The webapp exposes several REST API endpoints:

### GET `/api/status`
System status and last update time
```json
{
  "status": "online",
  "last_update": "2025-01-15 10:30:00",
  "has_data": true,
  "has_analysis": true
}
```

### GET `/api/current`
Current top 15 with volume changes (fetches fresh data from Hyperliquid)
```json
{
  "timestamp": "2025-01-15T10:30:00",
  "data": [
    {
      "symbol": "DOGE",
      "rank": 1,
      "volume": 45000000,
      "volume_formatted": "$45.00M",
      "price": 0.0825,
      "change_24h": 5.2,
      "volume_change_4h": 23.5,
      "volume_change_24h": 15.8,
      "rank_change_4h": 2,
      "funding_rate": 0.0125,
      "open_interest": 12500000,
      "is_new_entry": false
    }
  ]
}
```

### GET `/api/latest`
Latest snapshot from CSV (doesn't fetch new data - instant)

### GET `/api/analysis`
Latest AI swarm analysis results

### POST `/api/run-check`
Run a full check with AI analysis (takes 30-60 seconds)

### GET `/api/history?hours=24`
Get historical data for the last N hours

### GET `/api/symbols`
Get list of all tracked symbols

### GET `/api/symbol/<symbol>`
Get detailed historical data for a specific symbol

## How It Works

### Data Flow

1. **Data Collection**: Fetches data from Hyperliquid API every 4 hours (or on-demand)
2. **Change Calculation**: Compares current snapshot with previous snapshots (4H and 24H)
3. **AI Analysis**: Sends volume patterns to SwarmAgent for multi-model analysis
4. **Data Storage**: Logs all data to CSV and JSONL files in `src/data/volume_agent/`
5. **Web Display**: Flask serves the data through API endpoints and web interface

### Data Storage

All data is stored in the main project's data directory:
```
src/data/volume_agent/
├── volume_history.csv       # All volume snapshots
└── agent_analysis.jsonl     # AI swarm analysis results
```

### Integration with Volume Agent

The webapp imports and uses functions directly from `src/agents/volume_agent.py`:
- `get_top_altcoins()` - Fetch current data
- `calculate_changes()` - Calculate volume/rank changes
- `run_swarm_analysis()` - Run AI analysis
- Data logging functions

## Configuration

### Change Check Interval

The standalone `volume_agent.py` runs every 4 hours. To change this, edit:
```python
# In src/agents/volume_agent.py
CHECK_INTERVAL = 4 * 60 * 60  # seconds
```

### Change Top N Tokens

To track more or fewer tokens:
```python
# In src/agents/volume_agent.py
TOP_N = 15  # Change to desired number
```

### Exclude Tokens

To exclude specific tokens (defaults exclude BTC/ETH/SOL):
```python
# In src/agents/volume_agent.py
EXCLUDED_TOKENS = ['BTC', 'ETH', 'SOL', 'USDT']
```

## Development

### Project Structure
```
webapp/volume_agent/
├── app.py                    # Flask application
├── requirements.txt          # Python dependencies
├── README.md                # This file
├── templates/
│   └── index.html           # Main dashboard template
├── static/
│   ├── css/
│   │   └── style.css        # Styling
│   └── js/
│       └── app.js           # Client-side logic
└── data/                    # Symlink to src/data/volume_agent/
```

### Adding Features

#### Add New API Endpoint
```python
@app.route('/api/your-endpoint')
def api_your_endpoint():
    # Your logic here
    return jsonify({'data': 'value'})
```

#### Add New UI Section
1. Add HTML in `templates/index.html`
2. Add styles in `static/css/style.css`
3. Add JavaScript in `static/js/app.js`

## Troubleshooting

### Port Already in Use
If port 5000 is occupied, change the port in `app.py`:
```python
app.run(port=5001)  # Use different port
```

### No Data Available
Run the standalone volume agent first to generate initial data:
```bash
cd ../../  # Back to project root
python src/agents/volume_agent.py --once
```

### AI Analysis Not Working
Check that all AI API keys are configured in `.env`:
```bash
# In project root
cat .env | grep -E "(ANTHROPIC|OPENAI|DEEPSEEK|GROQ|GEMINI)"
```

### CORS Issues
If accessing from a different domain, CORS is already enabled via `flask-cors`.

## Performance

- **Data Refresh**: ~2-3 seconds (fetches from Hyperliquid)
- **Full AI Check**: 30-60 seconds (depends on AI provider response times)
- **Auto-Refresh**: Every 5 minutes (configurable)
- **API Response Time**: <100ms for cached data

## Security Notes

- **Local Use Only**: Default configuration binds to `0.0.0.0` - accessible on local network
- **No Authentication**: Add authentication if exposing to internet
- **API Keys**: Never expose `.env` file or commit API keys
- **Rate Limiting**: Consider adding rate limiting for production use

## Future Enhancements

- [ ] WebSocket support for real-time updates
- [ ] Historical charts with Chart.js
- [ ] Token detail pages with full history
- [ ] Email/Discord alerts for signals
- [ ] User authentication and saved preferences
- [ ] Mobile app version
- [ ] Export data to CSV/JSON
- [ ] Backtesting integration

## Credits

**Made by Moon Dev**
- YouTube: [Moon Dev](https://youtube.com/@moon-dev)
- GitHub: [moon-dev-ai-agents](https://github.com/moon-dev-ai-agents)
- Discord: Join for support and updates

## License

Part of the Moon Dev AI Agents project - free and open source for educational purposes.

---

**Disclaimer**: This is an experimental educational project. Trading cryptocurrencies carries substantial risk of loss. This tool is for learning purposes only and should not be used as financial advice.
