from typing import Dict, List, Optional
from fastapi import WebSocket, WebSocketDisconnect
from jose import jwt, JWTError
from .auth import SECRET_KEY, ALGORITHM
import json


class ConnectionManager:
    def __init__(self):
        # map user_id (str) -> list of websocket connections
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, token: Optional[str]):
        # validate token and accept connection
        if not token:
            # reject connection
            await websocket.close(code=1008)
            return None

        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            user_id = str(payload.get("sub"))
        except JWTError:
            await websocket.close(code=1008)
            return None

        await websocket.accept()
        self.active_connections.setdefault(user_id, []).append(websocket)
        return user_id

    def disconnect(self, websocket: WebSocket):
        # remove websocket from any user lists
        for user_id, sockets in list(self.active_connections.items()):
            if websocket in sockets:
                sockets.remove(websocket)
            if not sockets:
                del self.active_connections[user_id]

    async def send_personal_message(self, message: dict, websocket: WebSocket):
        await websocket.send_text(json.dumps(message))

    async def send_to_user(self, user_id: Optional[int], message: dict):
        if user_id is None:
            return
        sockets = self.active_connections.get(str(user_id), [])
        for ws in list(sockets):
            try:
                await ws.send_text(json.dumps(message))
            except Exception:
                # ignore send errors; cleanup will occur elsewhere
                pass

    async def broadcast(self, message: dict):
        for sockets in list(self.active_connections.values()):
            for ws in list(sockets):
                try:
                    await ws.send_text(json.dumps(message))
                except Exception:
                    pass


manager = ConnectionManager()
