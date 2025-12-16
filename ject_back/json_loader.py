import json
from database import SessionLocal
from models import Server

def load_servers_from_json(json_path):
    session = SessionLocal()
    with open(json_path, 'r', encoding='utf-8') as f:
        servers_data = json.load(f)

    for server_data in servers_data:
        server = Server(
            name=server_data['name'],
            url=server_data['url'],
            open_date=server_data['open_date'],  
            rating=server_data.get('rating', ''),
            status=server_data.get('status', False),
            description=server_data.get('description', {}),
        )

        session.add(server)

    session.commit()
    session.close()
    print(f"✅ Успешно загружено {len(servers_data)} серверов в базу!")

if __name__ == "__main__":
    load_servers_from_json('./servers.json')
