import numpy as np
from PIL import Image

class StegoEngine:
    HEADER = b'CNS1'

    @staticmethod
    def hide_data(image_path: str, output_path: str, data: bytes):
        img = Image.open(image_path).convert('RGB')
        img_arr = np.array(img)
        
        # Format payload: HEADER + 4-byte length + data
        length_bytes = len(data).to_bytes(4, 'big')
        payload = StegoEngine.HEADER + length_bytes + data
        
        # Convert payload to bits
        payload_bits = np.unpackbits(np.frombuffer(payload, dtype=np.uint8))
        
        max_capacity = img_arr.size
        if len(payload_bits) > max_capacity:
            raise ValueError(f"Payload too large. Need {len(payload_bits)} bits, but image has {max_capacity} bits.")
            
        # Flatten image array
        flat_img = img_arr.flatten()
        
        # Clear LSB and set to payload bits
        mask = np.uint8(254)
        flat_img[:len(payload_bits)] = (flat_img[:len(payload_bits)] & mask) | payload_bits
        
        # Reshape and save
        stego_img_arr = flat_img.reshape(img_arr.shape)
        stego_img = Image.fromarray(stego_img_arr)
        stego_img.save(output_path, format="PNG")

    @staticmethod
    def extract_data(image_path: str) -> bytes:
        img = Image.open(image_path).convert('RGB')
        img_arr = np.array(img)
        flat_img = img_arr.flatten()
        
        # Extract LSBs
        lsbs = flat_img & 1
        
        # Need at least HEADER + 4 bytes length = 8 bytes = 64 bits
        if len(lsbs) < 64:
            raise ValueError("Image too small to contain header")
            
        header_bits = lsbs[:64]
        header_bytes = np.packbits(header_bits).tobytes()
        
        if header_bytes[:4] != StegoEngine.HEADER:
            raise ValueError("No hidden data found (invalid header)")
            
        data_len = int.from_bytes(header_bytes[4:8], 'big')
        
        total_bits = 64 + data_len * 8
        if total_bits > len(lsbs):
            raise ValueError("Stated data length exceeds image capacity")
            
        data_bits = lsbs[64:total_bits]
        data_bytes = np.packbits(data_bits).tobytes()
        return data_bytes
