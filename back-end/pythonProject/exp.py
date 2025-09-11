import requests

API_URL = "https://api-inference.huggingface.co/models/openai/gpt-oss-20b"
headers = {"Authorization": f"Bearer HF_TOKEN"}

data = {
    "inputs": "Explain quantum mechanics simply.",
    "parameters": {"max_new_tokens": 200}
}

response = requests.post(API_URL, headers=headers, json=data)
result = response.json()
print(result)   # 👈 see the raw output first
