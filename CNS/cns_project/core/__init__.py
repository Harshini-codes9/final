def serialize_payload(otp_cipher: bytes, elgamal_cipher: list[tuple[int, int]]) -> bytes:
    """Serializes the payload into bytes."""
    num_pairs = len(elgamal_cipher)
    payload = num_pairs.to_bytes(2, 'big')
    for c1, c2 in elgamal_cipher:
        payload += c1.to_bytes(32, 'big') + c2.to_bytes(32, 'big')
    payload += otp_cipher
    return payload

def deserialize_payload(payload: bytes) -> tuple[bytes, list[tuple[int, int]]]:
    """Deserializes bytes back into OTP cipher and ElGamal pairs."""
    num_pairs = int.from_bytes(payload[:2], 'big')
    idx = 2
    elgamal_cipher = []
    for _ in range(num_pairs):
        c1 = int.from_bytes(payload[idx:idx+32], 'big')
        c2 = int.from_bytes(payload[idx+32:idx+64], 'big')
        elgamal_cipher.append((c1, c2))
        idx += 64
    otp_cipher = payload[idx:]
    return otp_cipher, elgamal_cipher
