import requests
import json

API_URL = "http://localhost:8000"

def test_login():
    print("=" * 60)
    print("Testing DeliverIQ Login")
    print("=" * 60)

    login_data = {
        "email": "test@example.com",
        "password": "password"
    }

    print(f"\nSending POST request to {API_URL}/auth/login")
    print(f"Data: {json.dumps(login_data, indent=2)}")

    try:
        response = requests.post(
            f"{API_URL}/auth/login",
            json=login_data,
            headers={"Content-Type": "application/json"}
        )

        print(f"\nStatus Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")

        if response.status_code == 200:
            print("\n✅ LOGIN SUCCESSFUL!")
            token = response.json().get("access_token")
            print(f"Access Token: {token[:50]}...")
            return True
        else:
            print("\n❌ LOGIN FAILED")
            return False

    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        print("Make sure backend is running on http://localhost:8000")
        return False

def test_all_accounts():
    accounts = [
        ("admin@example.com", "password", "Admin"),
        ("agent@example.com", "password", "Agent"),
        ("test@example.com", "password", "Customer"),
    ]

    print("\n" + "=" * 60)
    print("Testing All Accounts")
    print("=" * 60)

    for email, password, role in accounts:
        print(f"\n{role} ({email}):")
        login_data = {"email": email, "password": password}

        try:
            response = requests.post(
                f"{API_URL}/auth/login",
                json=login_data,
                timeout=5
            )

            if response.status_code == 200:
                data = response.json()
                print(f"  ✅ Success - Role: {data.get('role')}")
            else:
                print(f"  ❌ Failed - Status: {response.status_code}")
                print(f"     Error: {response.json().get('detail', 'Unknown error')}")
        except Exception as e:
            print(f"  ❌ Error: {e}")

if __name__ == "__main__":
    test_login()
    test_all_accounts()
