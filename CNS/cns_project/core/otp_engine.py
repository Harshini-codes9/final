import os

class OTPEngine:
    @staticmethod
    def generate_key(length: int) -> bytes:
        return os.urandom(length)

    @staticmethod
    def encrypt(plaintext: bytes, key: bytes) -> bytes:
        if len(plaintext) != len(key):
            raise ValueError("Key length must match plaintext length")
        return bytes(a ^ b for a, b in zip(plaintext, key))

    @staticmethod
    def decrypt(ciphertext: bytes, key: bytes) -> bytes:
        return OTPEngine.encrypt(ciphertext, key) # XOR is its own inverse
