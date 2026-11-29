from fastapi.testclient import TestClient
from main import app
from io import BytesIO


client = TestClient(app)


def test_login_success(monkeypatch):

    class MockCursor:
        def __init__(self):
            self.last_query = ""

        def execute(self, query, params):
            self.last_query = query

        def fetchone(self):
            if "FROM user u" in self.last_query:
                return {
                    "usr_id": 1,
                    "username": "user",
                    "password_hash": "$2b$12$bAOP2zkt81DFDMN1YayfWul8oUJuT3VO3jYMVzqlJ2SBVfz8GsISe"
                }
            elif "FROM chat" in self.last_query:
                return {
                    "cht_id": 10,
                    "chatname": "Testchat"
                }
            return None

        def close(self):
            pass

    class MockConnection:
        def cursor(self, dictionary=True):
            return MockCursor()

        def close(self):
            pass

    def mock_get_db_connection():
        return MockConnection()

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)

    response = client.post(
        "/api/login",
        json={"username": "user", "password": "pw"}
    )

    assert response.status_code == 200



def test_login_failure(monkeypatch):

    class MockCursor:
        def __init__(self):
            self.last_query = ""

        def execute(self, query, params):
            self.last_query = query

        def fetchone(self):
            if "FROM user u" in self.last_query:
                return {
                    "usr_id": 1,
                    "username": "user",
                    "password_hash": "$2b$12$bAOP2zkt81DFDMN1YayfWul8oUJuT3VOseSMVzqlJ2SBVfz8GsISe"
                }
            elif "FROM chat" in self.last_query:
                return {
                    "cht_id": 10,
                    "chatname": "Testchat"
                }
            return None

        def close(self):
            pass

    class MockConnection:
        def cursor(self, dictionary=True):
            return MockCursor()

        def close(self):
            pass

    def mock_get_db_connection():
        return MockConnection()

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)

    response = client.post(
        "/api/login",
        json={"username": "user", "password": "pw"}
    )

    assert response.status_code == 401



def test_create_new_chat_success(monkeypatch):

    class MockCursor:
        lastrowid = 42

        def execute(self, query, params):
            pass

        def close(self):
            pass

    class MockConnection:
        def cursor(self, dictionary=True):
            return MockCursor()

        def commit(self):
            pass

        def close(self):
            pass

    def mock_get_db_connection():
        return MockConnection()

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)

    response = client.post(
        "/api/newChat",
        json={"usr_id": 1, "chatname": "Neuer Chat"}
    )

    assert response.status_code == 200
    assert response.json() == {
        "cht_id": 42,
        "chatname": "Neuer Chat",
        "status": "success"
    }



def test_create_new_chat_db_error(monkeypatch):

    class MockCursor:
        def execute(self, query, params):
            raise Exception("DB insert failed")

        def close(self):
            pass

    class MockConnection:
        def cursor(self, dictionary=True):
            return MockCursor()

        def commit(self):
            pass

        def rollback(self):
            pass

        def close(self):
            pass

    def mock_get_db_connection():
        return MockConnection()

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)

    response = client.post(
        "/api/newChat",
        json={"usr_id": 1, "chatname": "Neuer Chat"}
    )

    assert response.status_code == 500



def test_get_chat_history_success(monkeypatch):

    class MockCursor:
        def execute(self, query, params):
            pass

        def fetchall(self):
            return [
                {"prom_text": "Hallo", "out_text": "Hi!"},
                {"prom_text": "Wie geht's?", "out_text": "Gut, danke!"},
            ]

        def close(self):
            pass

    class MockConnection:
        def cursor(self, dictionary=True):
            return MockCursor()

        def close(self):
            pass

    def mock_get_db_connection():
        return MockConnection()

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)

    response = client.get("/api/chat-history/1")

    assert response.status_code == 200
    assert response.json() == ["Hallo", "Hi!", "Wie geht's?", "Gut, danke!"]



def test_get_chat_history_empty(monkeypatch):

    class MockCursor:
        def execute(self, query, params):
            pass

        def fetchall(self):
            return []

        def close(self):
            pass

    class MockConnection:
        def cursor(self, dictionary=True):
            return MockCursor()

        def close(self):
            pass

    def mock_get_db_connection():
        return MockConnection()

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)

    response = client.get("/api/chat-history/1")

    assert response.status_code == 200
    assert response.json() == []



def test_get_chat_history_db_unavailable(monkeypatch):

    def mock_get_db_connection():
        return None

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)

    response = client.get("/api/chat-history/1")

    assert response.status_code == 503



def test_get_chat_history_db_error(monkeypatch):

    class MockCursor:
        def execute(self, query, params):
            raise Exception("DB error")

        def close(self):
            pass

    class MockConnection:
        def cursor(self, dictionary=True):
            return MockCursor()

        def close(self):
            pass

    def mock_get_db_connection():
        return MockConnection()

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)

    response = client.get("/api/chat-history/1")

    assert response.status_code == 500



def test_audio_to_server_success(monkeypatch):

    class MockHistoryCursor:
        def execute(self, query, params):
            pass

        def fetchall(self):
            return [
                {"prom_text": "Hallo", "out_text": "Hi!"},
                {"prom_text": "Wie geht's?", "out_text": "Gut!"}
            ]

        def close(self):
            pass

    class MockInsertCursor:
        def __init__(self):
            self.lastrowid = 99

        def execute(self, query, params):
            pass

        def close(self):
            pass

    class MockHistoryConnection:
        def cursor(self, dictionary=True):
            return MockHistoryCursor()

        def rollback(self):
            pass

        def close(self):
            pass

    class MockInsertConnection:
        def cursor(self, dictionary=True):
            return MockInsertCursor()

        def commit(self):
            pass

        def rollback(self):
            pass

        def close(self):
            pass

    connections = [MockHistoryConnection(), MockInsertConnection()]

    def mock_get_db_connection():
        return connections.pop(0)

    class MockResponse:
        status_code = 200

        def json(self):
            return {
                "transcript": "Das ist mein Text",
                "assistant_text": "Das ist die Antwort",
                "audio_wav_base64": "BASE64AUDIO"
            }

    def mock_requests_post(url, files, data, timeout):
        return MockResponse()

    monkeypatch.setattr("main.get_db_connection", mock_get_db_connection)
    monkeypatch.setattr("main.requests.post", mock_requests_post)

    response = client.post(
        "/api/audioToServer",
        files={"file": ("test.wav", BytesIO(b"fake audio data"), "audio/wav")},
        data={
            "chat_id": "1",
            "language": "de",
            "voice": "de_DE-thorsten-low"
        }
    )

    assert response.status_code == 200
    assert response.json() == {
        "status": "success",
        "audio": "BASE64AUDIO"
    }