#!/usr/bin/env python3
"""
VOLUME AGENT WEBAPP
Made by Moon Dev

Flask web application for the Hyperliquid Volume Agent.
Provides real-time volume monitoring, AI swarm analysis, and trading signals.
"""

import os
import sys
import json
import csv
from datetime import datetime
from pathlib import Path
from flask import Flask, render_template, jsonify, request
from flask_cors import CORS

# Add project root to path
project_root = str(Path(__file__).parent.parent.parent)
if project_root not in sys.path:
    sys.path.insert(0, project_root)

# Import volume agent functions
from src.agents.volume_agent import (
    get_top_altcoins,
    load_previous_snapshot,
    load_24h_snapshot,
    calculate_changes,
    run_swarm_analysis,
    format_volume,
    initialize_data_dir,
    log_volume_snapshot,
    log_agent_analysis,
    DATA_DIR,
    VOLUME_LOG,
    ANALYSIS_LOG
)

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for API access

# Ensure data directory exists
initialize_data_dir()

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def get_latest_snapshot():
    """Get the latest volume snapshot from CSV"""
    if not os.path.exists(VOLUME_LOG):
        return None

    try:
        with open(VOLUME_LOG, 'r') as f:
            reader = csv.DictReader(f)
            rows = list(reader)

            if len(rows) == 0:
                return None

            # Get the most recent timestamp
            latest_timestamp = rows[-1]['timestamp']

            # Get all rows with that timestamp
            latest_data = []
            for row in rows:
                if row['timestamp'] == latest_timestamp:
                    latest_data.append({
                        'rank': int(row['rank']),
                        'symbol': row['symbol'],
                        'volume_24h': float(row['volume_24h']),
                        'price': float(row['price']),
                        'change_24h': float(row['change_24h_pct']),
                        'funding_rate': float(row['funding_rate_pct']),
                        'open_interest': float(row['open_interest']),
                        'timestamp': latest_timestamp,
                        'datetime': row['datetime']
                    })

            return latest_data

    except Exception as e:
        print(f"Error loading latest snapshot: {e}")
        return None

def get_latest_analysis():
    """Get the latest AI swarm analysis from JSONL"""
    if not os.path.exists(ANALYSIS_LOG):
        return None

    try:
        with open(ANALYSIS_LOG, 'r') as f:
            lines = f.readlines()

            if len(lines) == 0:
                return None

            # Get the last line (most recent analysis)
            latest = json.loads(lines[-1])
            return latest

    except Exception as e:
        print(f"Error loading latest analysis: {e}")
        return None

def get_history(hours=24):
    """Get historical data for the last N hours"""
    if not os.path.exists(VOLUME_LOG):
        return []

    try:
        with open(VOLUME_LOG, 'r') as f:
            reader = csv.DictReader(f)
            rows = list(reader)

            if len(rows) == 0:
                return []

            # Calculate how many snapshots to include (1 every 4 hours)
            num_snapshots = (hours // 4) + 1

            # Get unique timestamps
            timestamps = sorted(list(set(row['timestamp'] for row in rows)))

            # Take the last N timestamps
            recent_timestamps = timestamps[-num_snapshots:]

            # Get all rows with those timestamps
            history = []
            for row in rows:
                if row['timestamp'] in recent_timestamps:
                    history.append({
                        'rank': int(row['rank']),
                        'symbol': row['symbol'],
                        'volume_24h': float(row['volume_24h']),
                        'price': float(row['price']),
                        'change_24h': float(row['change_24h_pct']),
                        'funding_rate': float(row['funding_rate_pct']),
                        'open_interest': float(row['open_interest']),
                        'timestamp': row['timestamp'],
                        'datetime': row['datetime']
                    })

            return history

    except Exception as e:
        print(f"Error loading history: {e}")
        return []

# ============================================================================
# WEB ROUTES
# ============================================================================

@app.route('/')
def index():
    """Main dashboard page"""
    return render_template('index.html')

@app.route('/api/status')
def api_status():
    """Get system status"""
    latest_snapshot = get_latest_snapshot()
    latest_analysis = get_latest_analysis()

    status = {
        'status': 'online',
        'last_update': latest_snapshot[0]['datetime'] if latest_snapshot else None,
        'has_data': latest_snapshot is not None,
        'has_analysis': latest_analysis is not None,
        'data_dir': DATA_DIR
    }

    return jsonify(status)

@app.route('/api/current')
def api_current():
    """Get current top 15 volume data with changes"""
    try:
        # Get current data
        current_tokens = get_top_altcoins()

        if not current_tokens:
            return jsonify({'error': 'Failed to fetch data from Hyperliquid'}), 500

        # Calculate changes
        previous_data = load_previous_snapshot()
        data_24h = load_24h_snapshot()
        changes = calculate_changes(current_tokens, previous_data, data_24h)

        # Format for API
        formatted_changes = []
        for change in changes:
            formatted_changes.append({
                'symbol': change['symbol'],
                'rank': change['current_rank'],
                'volume': change['current_volume'],
                'volume_formatted': format_volume(change['current_volume']),
                'price': change['current_price'],
                'change_24h': change['change_24h'],
                'volume_change_4h': change['volume_change_4h'],
                'volume_change_24h': change['volume_change_24h'],
                'rank_change_4h': change['rank_change_4h'],
                'funding_rate': change['funding_rate'],
                'open_interest': change['open_interest'],
                'is_new_entry': change['is_new_entry']
            })

        return jsonify({
            'timestamp': datetime.now().isoformat(),
            'data': formatted_changes
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/latest')
def api_latest():
    """Get latest snapshot from CSV (doesn't fetch new data)"""
    latest = get_latest_snapshot()

    if not latest:
        return jsonify({'error': 'No data available'}), 404

    return jsonify({
        'timestamp': latest[0]['datetime'],
        'data': latest
    })

@app.route('/api/analysis')
def api_analysis():
    """Get latest AI swarm analysis"""
    analysis = get_latest_analysis()

    if not analysis:
        return jsonify({'error': 'No analysis available'}), 404

    return jsonify(analysis)

@app.route('/api/run-check', methods=['POST'])
def api_run_check():
    """Run a volume check and analysis (can take 30-60 seconds)"""
    try:
        # Get current data
        current_tokens = get_top_altcoins()

        if not current_tokens:
            return jsonify({'error': 'Failed to fetch data'}), 500

        # Calculate changes
        previous_data = load_previous_snapshot()
        data_24h = load_24h_snapshot()
        changes = calculate_changes(current_tokens, previous_data, data_24h)

        # Run AI swarm analysis
        swarm_result = run_swarm_analysis(changes)

        # Log the data
        log_volume_snapshot(current_tokens)
        log_agent_analysis(changes, swarm_result)

        # Format response
        formatted_changes = []
        for change in changes:
            formatted_changes.append({
                'symbol': change['symbol'],
                'rank': change['current_rank'],
                'volume': change['current_volume'],
                'volume_formatted': format_volume(change['current_volume']),
                'price': change['current_price'],
                'change_24h': change['change_24h'],
                'volume_change_4h': change['volume_change_4h'],
                'volume_change_24h': change['volume_change_24h'],
                'rank_change_4h': change['rank_change_4h'],
                'funding_rate': change['funding_rate'],
                'open_interest': change['open_interest'],
                'is_new_entry': change['is_new_entry']
            })

        return jsonify({
            'success': True,
            'timestamp': datetime.now().isoformat(),
            'data': formatted_changes,
            'analysis': swarm_result
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history')
def api_history():
    """Get historical data"""
    hours = request.args.get('hours', default=24, type=int)
    history = get_history(hours)

    if not history:
        return jsonify({'error': 'No historical data available'}), 404

    return jsonify({
        'hours': hours,
        'data': history
    })

@app.route('/api/symbols')
def api_symbols():
    """Get list of all tracked symbols"""
    latest = get_latest_snapshot()

    if not latest:
        return jsonify({'error': 'No data available'}), 404

    symbols = [item['symbol'] for item in latest]

    return jsonify({
        'symbols': symbols,
        'count': len(symbols)
    })

@app.route('/api/symbol/<symbol>')
def api_symbol_details(symbol):
    """Get detailed data for a specific symbol"""
    history = get_history(hours=48)

    if not history:
        return jsonify({'error': 'No data available'}), 404

    # Filter for the specific symbol
    symbol_data = [item for item in history if item['symbol'] == symbol.upper()]

    if not symbol_data:
        return jsonify({'error': f'Symbol {symbol} not found'}), 404

    return jsonify({
        'symbol': symbol.upper(),
        'data': symbol_data
    })

# ============================================================================
# MAIN
# ============================================================================

if __name__ == '__main__':
    print("\n" + "=" * 80)
    print("🚀 VOLUME AGENT WEBAPP - Starting...")
    print("=" * 80)
    print(f"📊 Data Directory: {DATA_DIR}")
    print("🌐 Access at: http://localhost:5000")
    print("📡 API Docs: http://localhost:5000/api/status")
    print("=" * 80 + "\n")

    # Run Flask app
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True,
        threaded=True
    )
