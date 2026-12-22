import unittest
import numpy as np
from PIL import Image
import os
import tempfile
from core.otp_engine import OTPEngine
from core.elgamal_engine import ElGamalEngine
from core.stego_engine import StegoEngine
from core import serialize_payload, deserialize_payload

class TestCNSPipeline(unittest.TestCase):
    def setUp(self):
        # Create a synthetic image for testing
        self.test_dir = tempfile.TemporaryDirectory()
        self.cover_path = os.path.join(self.test_dir.name, "cover.png")
        self.stego_path = os.path.join(self.test_dir.name, "stego.png")
        
        # 200x200 RGB image is 200*200*3 = 120,000 bytes = 120,000 bits of stego capacity
        img_array = np.random.randint(0, 256, (200, 200, 3), dtype=np.uint8)
        Image.fromarray(img_array).save(self.cover_path)

    def tearDown(self):
        self.test_dir.cleanup()

    def test_end_to_end_pipeline(self):
        # 1. Original Message
        original_message = b"This is a highly confidential message for the CNS lab presentation!"
        
        # 2. OTP Encryption
        otp_key = OTPEngine.generate_key(len(original_message))
        otp_ciphertext = OTPEngine.encrypt(original_message, otp_key)
        
        # 3. ElGamal Encryption
        elgamal = ElGamalEngine()
        pub_key, priv_key = elgamal.generate_keys()
        _, _, h = pub_key
        elgamal_ciphertext = elgamal.encrypt(otp_key, h)
        
        # 4. Serialization
        payload = serialize_payload(otp_ciphertext, elgamal_ciphertext)
        
        # 5. Steganography Embedding
        StegoEngine.hide_data(self.cover_path, self.stego_path, payload)
        
        # --- RECEIVER SIDE ---
        
        # 6. Steganography Extraction
        extracted_payload = StegoEngine.extract_data(self.stego_path)
        self.assertEqual(payload, extracted_payload, "Extracted payload does not match original payload")
        
        # 7. Deserialization
        extracted_otp_ciphertext, extracted_elgamal_ciphertext = deserialize_payload(extracted_payload)
        
        # 8. ElGamal Decryption
        decrypted_otp_key = elgamal.decrypt(extracted_elgamal_ciphertext, priv_key)
        self.assertEqual(otp_key, decrypted_otp_key, "Decrypted OTP key does not match original")
        
        # 9. OTP Decryption
        decrypted_message = OTPEngine.decrypt(extracted_otp_ciphertext, decrypted_otp_key)
        self.assertEqual(original_message, decrypted_message, "Decrypted message does not match original")

if __name__ == '__main__':
    unittest.main()
