# Volume Agent WebApp - API Examples

This document provides examples of how to interact with the Volume Agent WebApp API programmatically.

## Base URL

```
http://localhost:5000
```

## Python Examples

### Check System Status

```python
import requests

response = requests.get('http://localhost:5000/api/status')
status = response.json()

print(f"Status: {status['status']}")
print(f"Last Update: {status['last_update']}")
print(f"Has Data: {status['has_data']}")
```

### Get Current Volume Data

```python
import requests

response = requests.get('http://localhost:5000/api/current')
data = response.json()

print(f"Timestamp: {data['timestamp']}")
print(f"\nTop 15 Altcoins:")

for token in data['data']:
    print(f"\n{token['rank']}. {token['symbol']}")
    print(f"   Volume: {token['volume_formatted']}")
    print(f"   Price: ${token['price']:.4f}")
    print(f"   24H Change: {token['change_24h']:+.2f}%")

    if token['volume_change_4h']:
        print(f"   4H Volume Δ: {token['volume_change_4h']:+.1f}%")

    if token['is_new_entry']:
        print(f"   🆕 NEW ENTRY!")
```

### Run Full Check with AI Analysis

```python
import requests
import time

print("Running full check... (this takes 30-60 seconds)")
start = time.time()

response = requests.post('http://localhost:5000/api/run-check')
result = response.json()

elapsed = time.time() - start
print(f"✅ Completed in {elapsed:.1f} seconds")

# Get AI consensus
if 'analysis' in result and 'consensus_summary' in result['analysis']:
    print(f"\n🧠 AI Consensus: {result['analysis']['consensus_summary']}")

# Get top 3 tokens by volume
top_3 = result['data'][:3]
print(f"\nTop 3 by Volume:")
for token in top_3:
    print(f"{token['rank']}. {token['symbol']} - {token['volume_formatted']}")
```

### Get Latest AI Analysis

```python
import requests

response = requests.get('http://localhost:5000/api/analysis')
analysis = response.json()

# Print consensus
if 'consensus_summary' in analysis:
    print(f"🎯 Consensus: {analysis['consensus_summary']}")

# Print individual AI responses
print(f"\n📋 Individual AI Picks:")
for provider, data in analysis['responses'].items():
    if data['success']:
        print(f"\n{provider.upper()}:")
        print(f"  Response Time: {data['response_time']:.2f}s")
        print(f"  {data['response'][:200]}...")
```

### Get Historical Data

```python
import requests
from collections import defaultdict

# Get last 24 hours
response = requests.get('http://localhost:5000/api/history?hours=24')
history = response.json()

# Group by symbol
by_symbol = defaultdict(list)
for entry in history['data']:
    by_symbol[entry['symbol']].append(entry)

# Show volume trend for DOGE
if 'DOGE' in by_symbol:
    print("DOGE Volume Trend (last 24H):")
    for entry in sorted(by_symbol['DOGE'], key=lambda x: x['timestamp']):
        print(f"  {entry['datetime']}: ${entry['volume_24h']:,.0f}")
```

### Get Symbol Details

```python
import requests

symbol = 'DOGE'
response = requests.get(f'http://localhost:5000/api/symbol/{symbol}')
data = response.json()

print(f"{symbol} History:")
for entry in data['data']:
    print(f"\n{entry['datetime']}")
    print(f"  Rank: #{entry['rank']}")
    print(f"  Volume: ${entry['volume_24h']:,.0f}")
    print(f"  Price: ${entry['price']:.4f}")
    print(f"  24H Change: {entry['change_24h']:+.2f}%")
```

## JavaScript Examples

### Fetch Current Data

```javascript
async function getCurrentData() {
    const response = await fetch('http://localhost:5000/api/current');
    const data = await response.json();

    console.log('Top 15 Altcoins:', data.data);

    // Filter for volume accelerators (>50%)
    const accelerators = data.data.filter(t =>
        t.volume_change_4h && t.volume_change_4h > 50
    );

    console.log('Volume Accelerators:', accelerators);
}
```

### Run Check and Display Results

```javascript
async function runCheck() {
    console.log('Running check...');

    const response = await fetch('http://localhost:5000/api/run-check', {
        method: 'POST'
    });

    const result = await response.json();

    if (result.success) {
        console.log('Check complete!');
        console.log('AI Consensus:', result.analysis.consensus_summary);

        // Find biggest gainers
        const gainers = result.data
            .filter(t => t.change_24h > 0)
            .sort((a, b) => b.change_24h - a.change_24h)
            .slice(0, 5);

        console.log('Top 5 Gainers:', gainers);
    }
}
```

### Auto-Refresh Every 5 Minutes

```javascript
async function autoRefresh() {
    // Initial load
    await getCurrentData();

    // Refresh every 5 minutes
    setInterval(async () => {
        console.log('Auto-refreshing...');
        await getCurrentData();
    }, 5 * 60 * 1000);
}

autoRefresh();
```

## cURL Examples

### Get Status

```bash
curl http://localhost:5000/api/status | jq
```

### Get Current Data

```bash
curl http://localhost:5000/api/current | jq '.data[] | {symbol, rank, volume_formatted}'
```

### Run Full Check

```bash
curl -X POST http://localhost:5000/api/run-check | jq
```

### Get Latest Analysis

```bash
curl http://localhost:5000/api/analysis | jq '.consensus_summary'
```

### Get History

```bash
curl 'http://localhost:5000/api/history?hours=48' | jq
```

## Trading Bot Integration Example

Here's a simple example of integrating the Volume Agent into a trading bot:

```python
import requests
import time

class VolumeAgentBot:
    def __init__(self, api_url='http://localhost:5000'):
        self.api_url = api_url

    def get_trading_signals(self):
        """Get current trading signals"""
        response = requests.get(f'{self.api_url}/api/current')
        data = response.json()

        signals = []

        for token in data['data']:
            # Volume acceleration signal
            if token['volume_change_4h'] and token['volume_change_4h'] > 50:
                signals.append({
                    'symbol': token['symbol'],
                    'type': 'VOLUME_SPIKE',
                    'strength': 'HIGH',
                    'volume_change': token['volume_change_4h'],
                    'price': token['price']
                })

            # New entry + volume
            if token['is_new_entry'] and token['volume'] > 10_000_000:
                signals.append({
                    'symbol': token['symbol'],
                    'type': 'NEW_ENTRY',
                    'strength': 'MEDIUM',
                    'volume': token['volume'],
                    'price': token['price']
                })

            # Rank climbing
            if token['rank_change_4h'] and token['rank_change_4h'] >= 3:
                signals.append({
                    'symbol': token['symbol'],
                    'type': 'RANK_CLIMB',
                    'strength': 'MEDIUM',
                    'rank_change': token['rank_change_4h'],
                    'price': token['price']
                })

        return signals

    def get_ai_recommendation(self):
        """Get AI swarm consensus"""
        try:
            response = requests.get(f'{self.api_url}/api/analysis')
            analysis = response.json()
            return analysis.get('consensus_summary', None)
        except:
            return None

    def run(self):
        """Main bot loop"""
        while True:
            print(f"\n{'='*60}")
            print(f"Volume Agent Bot - {time.strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"{'='*60}")

            # Get signals
            signals = self.get_trading_signals()

            if signals:
                print(f"\n🚨 {len(signals)} Trading Signals:")
                for signal in signals:
                    print(f"\n  {signal['type']}: {signal['symbol']}")
                    print(f"  Strength: {signal['strength']}")
                    print(f"  Price: ${signal['price']:.4f}")
            else:
                print("\n✅ No signals - market steady")

            # Get AI recommendation
            ai_rec = self.get_ai_recommendation()
            if ai_rec:
                print(f"\n🧠 AI Recommendation: {ai_rec}")

            # Sleep for 5 minutes
            print(f"\n⏰ Next check in 5 minutes...")
            time.sleep(5 * 60)

# Run the bot
if __name__ == '__main__':
    bot = VolumeAgentBot()
    bot.run()
```

## Webhook Integration

You can set up webhooks to get notified when signals occur:

```python
import requests

def send_discord_webhook(signals):
    """Send trading signals to Discord"""
    webhook_url = "YOUR_DISCORD_WEBHOOK_URL"

    message = "🚨 **Volume Agent Signals**\n\n"
    for signal in signals:
        message += f"• {signal['type']}: **{signal['symbol']}** (${signal['price']:.4f})\n"

    requests.post(webhook_url, json={'content': message})

def send_telegram_message(signals):
    """Send trading signals to Telegram"""
    bot_token = "YOUR_BOT_TOKEN"
    chat_id = "YOUR_CHAT_ID"

    message = "🚨 Volume Agent Signals\n\n"
    for signal in signals:
        message += f"• {signal['type']}: {signal['symbol']} (${signal['price']:.4f})\n"

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    requests.post(url, json={'chat_id': chat_id, 'text': message})
```

## Error Handling

Always implement proper error handling:

```python
import requests
from requests.exceptions import RequestException

def safe_api_call(endpoint):
    """API call with error handling"""
    try:
        response = requests.get(
            f'http://localhost:5000/api/{endpoint}',
            timeout=30
        )
        response.raise_for_status()
        return response.json()
    except RequestException as e:
        print(f"API Error: {e}")
        return None
    except ValueError as e:
        print(f"JSON Decode Error: {e}")
        return None

# Usage
data = safe_api_call('current')
if data:
    print("Data received successfully")
else:
    print("Failed to get data")
```

## Rate Limiting

Be mindful of API rate limits:

```python
import time
from functools import wraps

def rate_limit(min_interval=5):
    """Decorator to enforce minimum time between API calls"""
    last_call = [0]

    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            now = time.time()
            time_since_last = now - last_call[0]

            if time_since_last < min_interval:
                time.sleep(min_interval - time_since_last)

            result = func(*args, **kwargs)
            last_call[0] = time.time()
            return result

        return wrapper
    return decorator

@rate_limit(min_interval=10)
def get_current_data():
    response = requests.get('http://localhost:5000/api/current')
    return response.json()
```

## Performance Tips

1. **Use `/api/latest`** for quick reads (doesn't fetch new data)
2. **Use `/api/current`** when you need fresh data (2-3 seconds)
3. **Use `/api/run-check`** sparingly (30-60 seconds with AI analysis)
4. **Cache responses** when appropriate
5. **Use auto-refresh** instead of polling too frequently

---

**Made by Moon Dev** | For more examples, visit the [GitHub repository](https://github.com/moon-dev-ai-agents)
