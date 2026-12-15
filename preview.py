import http.server
import socketserver
import webbrowser
import os
import sys

def run():
    target_dir = 'dist'
    if not os.path.exists(target_dir):
        print(f"Directory '{target_dir}' not found.")
        return

    os.chdir(target_dir)
    port = 3000
    handler = http.server.SimpleHTTPRequestHandler
    
    print("=" * 60)
    print("  A2Z Mobile Skardu - Running Pre-Built Standalone Application")
    print("=" * 60)
    print(f"Opening browser at: http://localhost:{port}")
    print("Press Ctrl+C to stop the server.")
    print("=" * 60)

    try:
        webbrowser.open(f"http://localhost:{port}")
        with socketserver.TCPServer(("", port), handler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    except Exception as e:
        print("Error:", e)

if __name__ == '__main__':
    run()
