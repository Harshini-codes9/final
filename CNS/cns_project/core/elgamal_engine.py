import secrets

def egcd(a, b):
    if a == 0:
        return (b, 0, 1)
    else:
        g, y, x = egcd(b % a, a)
        return (g, x - (b // a) * y, y)

def modinv(a, m):
    g, x, y = egcd(a, m)
    if g != 1:
        raise Exception('Modular inverse does not exist')
    else:
        return x % m

# A 256-bit safe prime for fast demos
# Generated using openssl prime -generate -safe -bits 256
DEFAULT_P = 86833176188118864955181944012799599158381273935246738914613206161690089868779
DEFAULT_G = 2 # primitive root

class ElGamalEngine:
    def __init__(self, p=DEFAULT_P, g=DEFAULT_G):
        self.p = p
        self.g = g
        # 256 bits is 32 bytes. We chunk into smaller sizes to prefix securely.
        self.chunk_size = 30 
        
    def generate_keys(self):
        # Private key x
        x = secrets.randbelow(self.p - 2) + 1
        # Public key h
        h = pow(self.g, x, self.p)
        return (self.p, self.g, h), x

    def encrypt_chunk(self, m_int, h):
        y = secrets.randbelow(self.p - 2) + 1
        c1 = pow(self.g, y, self.p)
        c2 = (m_int * pow(h, y, self.p)) % self.p
        return c1, c2
        
    def decrypt_chunk(self, c1, c2, x):
        s = pow(c1, x, self.p)
        s_inv = modinv(s, self.p)
        m_int = (c2 * s_inv) % self.p
        return m_int

    def encrypt(self, data: bytes, h: int) -> list[tuple[int, int]]:
        chunks = [data[i:i+self.chunk_size] for i in range(0, len(data), self.chunk_size)]
        cipher = []
        for chunk in chunks:
            # We prefix a 1-byte marker to preserve leading zeros in the chunk
            padded_chunk = b'\x01' + chunk
            m_int = int.from_bytes(padded_chunk, 'big')
            if m_int >= self.p:
                raise ValueError("Chunk too large for prime p")
            c1, c2 = self.encrypt_chunk(m_int, h)
            cipher.append((c1, c2))
        return cipher

    def decrypt(self, cipher: list[tuple[int, int]], x: int) -> bytes:
        data = bytearray()
        for c1, c2 in cipher:
            m_int = self.decrypt_chunk(c1, c2, x)
            # Recover padded bytes, strip leading zeroes caused by length padding
            padded_chunk = m_int.to_bytes(32, 'big').lstrip(b'\x00')
            if not padded_chunk.startswith(b'\x01'):
                raise ValueError("Decryption error or corrupted data")
            data.extend(padded_chunk[1:])
        return bytes(data)
