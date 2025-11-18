# Volume Agent WebApp - Quick Start Guide

**Get up and running in 60 seconds**

## 1. Install Dependencies

```bash
cd webapp/volume_agent
pip install -r requirements.txt
```

## 2. Start the WebApp

### Option A: Using the start script
```bash
./start.sh
```

### Option B: Direct Python
```bash
python app.py
```

## 3. Access the Interface

Open your browser:
```
http://localhost:5000
```

## 4. First Time Use

If you see "No data available", run the volume agent once to generate initial data:

```bash
# From project root
cd ../..
python src/agents/volume_agent.py --once
```

Then refresh the webapp.

## 5. Key Features

### Refresh Data Button
- Loads latest snapshot (instant)
- Use this for quick updates

### Run Full Check Button
- Fetches fresh data from Hyperliquid
- Runs AI swarm analysis
- Takes 30-60 seconds
- Use when you want new analysis

### Auto-Refresh Toggle
- Automatically refreshes every 5 minutes
- Great for monitoring

## 6. API Access

Test the API:
```bash
curl http://localhost:5000/api/status
```

See `API_EXAMPLES.md` for more examples.

## Troubleshooting

### Port 5000 already in use?
Edit `app.py` and change the port:
```python
app.run(port=5001)  # Use different port
```

### Missing dependencies?
```bash
pip install -r requirements.txt
```

### No data showing?
Run the volume agent first:
```bash
python ../../src/agents/volume_agent.py --once
```

## What's Next?

- Read the full `README.md` for detailed documentation
- Check `API_EXAMPLES.md` for programmatic access
- Integrate with your trading bot
- Set up alerts and notifications

---

**Made by Moon Dev** 🚀
