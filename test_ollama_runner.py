<![CDATA[
import requests

def test_ollama_model_runner(url):
    try:
        response = requests.post(url, json={"prompt": "Hello, how are you?"})
        response.raise_for_status()
        print("Ollama model runner test successful!")
    except requests.HTTPError as http_err:
        print(f"HTTP error occurred: {http_err}")
    except Exception as err:
        print(f"An error occurred: {err}")

# Test the Ollama model runner
test_ollama_model_runner("http://172.16.0.100")
]]>