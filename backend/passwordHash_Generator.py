import bcrypt

# Dein gewünschtes Test-Passwort
password = "pw"

# Hash erstellen
# 1. Passwort in Bytes umwandeln
# 2. Salt generieren und hashen
hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

# Als String anzeigen lassen, damit du ihn kopieren kannst
print(f"Passwort: {password}")
print(f"Hash für die Datenbank: {hashed.decode('utf-8')}")

import bcrypt

password = "testpassword"
hashed = "$2b$12$VGcXs.DJ.UrDUuez2Akw5.UazeECI5nPvMwSpwyLc0.9ChKO8BZWa"

print(bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8")))