import asyncio
import httpx
import sys

# Windows ProactorEventLoop policy fix for httpx/asyncio issues
if sys.platform == 'win32':
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

async def test_state_machine():
    base_url = "http://127.0.0.1:8000/api/v1"
    
    async with httpx.AsyncClient() as client:
        print("1. Creating a test project...")
        response = await client.post(f"{base_url}/projects/create_test", params={"title": "State Machine Test Project"})
        if response.status_code != 200:
            print(f"Failed to create project: {response.text}")
            return
        
        project_data = response.json()["data"]
        project_id = project_data["id"]
        print(f"Project created: ID={project_id}, Status={project_data['status']}")

        print("\n2. Testing valid transition: DRAFT -> OPEN")
        response = await client.post(f"{base_url}/projects/{project_id}/status", params={"new_status": "OPEN"})
        if response.status_code == 200:
            print("Transition successful!")
            print(response.json())
        else:
            print(f"Transition failed: {response.text}")

        print("\n3. Testing valid transition: OPEN -> IN_PROGRESS")
        response = await client.post(f"{base_url}/projects/{project_id}/status", params={"new_status": "IN_PROGRESS"})
        if response.status_code == 200:
            print("Transition successful! (Should trigger Notification Handler)")
            print(response.json())
        else:
            print(f"Transition failed: {response.text}")

        print("\n4. Testing invalid transition: IN_PROGRESS -> OPEN")
        response = await client.post(f"{base_url}/projects/{project_id}/status", params={"new_status": "OPEN"})
        if response.status_code == 400:
            print(f"Transition correctly blocked: {response.json()['detail']}")
        else:
            print(f"Unexpected response: {response.status_code}, {response.text}")

        print("\n5. Testing valid transition: IN_PROGRESS -> COMPLETED")
        response = await client.post(f"{base_url}/projects/{project_id}/status", params={"new_status": "COMPLETED"})
        if response.status_code == 200:
            print("Transition successful! (Should trigger Payment Handler)")
            print(response.json())
        else:
            print(f"Transition failed: {response.text}")

if __name__ == "__main__":
    asyncio.run(test_state_machine())
