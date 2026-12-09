"""Limit the browser's TLS traffic to the public RunLoad host and cut its network for offline testing."""
import select
import socket
from socketserver import StreamRequestHandler, ThreadingTCPServer
from threading import Lock, Thread

HOST = "peanutsdx53-lgtm.github.io"


class Tunnel(StreamRequestHandler):
    def handle(self):
        self.request.settimeout(10)
        try:
            method, authority, _ = self.rfile.readline(4096).decode("ascii").split()
            while self.rfile.readline(4096) not in (b"\r\n", b"\n", b""):
                pass
            if (method, authority) != ("CONNECT", f"{HOST}:443"):
                self.wfile.write(b"HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n")
                return
            if not self.server.connect_enabled:
                return
            with socket.create_connection((HOST, 443), timeout=10) as remote:
                with self.server.socket_lock:
                    if not self.server.connect_enabled:
                        return
                    self.server.tunnels.add(self.request)
                try:
                    self.wfile.write(b"HTTP/1.1 200 Connection established\r\n\r\n")
                    while self.server.connect_enabled:
                        readable, _, _ = select.select((self.request, remote), (), (), 1)
                        for source in readable:
                            target = remote if source is self.request else self.request
                            payload = source.recv(65536)
                            if not payload:
                                return
                            target.sendall(payload)
                finally:
                    with self.server.socket_lock:
                        self.server.tunnels.discard(self.request)
        except (OSError, ValueError, UnicodeError):
            return


class NetworkCut(ThreadingTCPServer):
    daemon_threads = True

    def __init__(self):
        self.connect_enabled = True
        self.tunnels = set()
        self.socket_lock = Lock()
        super().__init__(("127.0.0.1", 0), Tunnel)
        self.thread = Thread(target=self.serve_forever, daemon=True)
        self.thread.start()

    @property
    def browser_proxy(self):
        return {"server": f"http://127.0.0.1:{self.server_address[1]}"}

    def disconnect(self):
        with self.socket_lock:
            self.connect_enabled = False
            count = len(self.tunnels)
            for client in self.tunnels:
                try:
                    client.shutdown(socket.SHUT_RDWR)
                except OSError:
                    pass
        return count

    def close(self):
        self.disconnect()
        self.shutdown()
        self.server_close()
        self.thread.join(timeout=5)
