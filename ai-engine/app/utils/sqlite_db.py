import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'settings.db')

def init_sqlite_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            github_connected INTEGER DEFAULT 0,
            gitlab_connected INTEGER DEFAULT 0,
            gitlab_token TEXT DEFAULT ''
        )
    ''')
    cursor.execute('SELECT COUNT(*) FROM settings')
    if cursor.fetchone()[0] == 0:
        cursor.execute('INSERT INTO settings (github_connected, gitlab_connected, gitlab_token) VALUES (0, 0, "")')
    conn.commit()
    conn.close()

def get_sqlite_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn
