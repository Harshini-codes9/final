import argparse
import sys
import os

def run_demo():
    print("\033[94m--- CNS Secure Pipeline Demo ---\033[0m")
    from core.otp_engine import OTPEngine
    from core.elgamal_engine import ElGamalEngine
    from core.stego_engine import StegoEngine
    from core import serialize_payload, deserialize_payload
    import numpy as np
    from PIL import Image

    # Create dummy image
    print("\033[93m[*] Creating synthetic 100x100 cover image...\033[0m")
    img_array = np.random.randint(0, 256, (100, 100, 3), dtype=np.uint8)
    Image.fromarray(img_array).save("demo_cover.png")

    msg = b"Hello CNS Lab! This is a secret message."
    print(f"\033[92m[+] Original Message:\033[0m {msg}")

    print("\n\033[93m[*] 1. Generating OTP Key...\033[0m")
    otp_key = OTPEngine.generate_key(len(msg))
    print(f"    OTP Key: {otp_key.hex()}")

    print("\n\033[93m[*] 2. Encrypting with OTP...\033[0m")
    otp_cipher = OTPEngine.encrypt(msg, otp_key)
    print(f"    OTP Ciphertext: {otp_cipher.hex()}")

    print("\n\033[93m[*] 3. Setting up ElGamal...\033[0m")
    elgamal = ElGamalEngine()
    pub_key, priv_key = elgamal.generate_keys()
    print(f"    Public Key (h) (truncated): {str(pub_key[2])[:20]}...")
    print(f"    Private Key (x) (truncated): {str(priv_key)[:20]}...")

    print("\n\033[93m[*] 4. Encrypting OTP Key with ElGamal...\033[0m")
    elgamal_cipher = elgamal.encrypt(otp_key, pub_key[2])
    print(f"    Encrypted Key chunks: {len(elgamal_cipher)}")
    
    print("\n\033[93m[*] 5. Serializing Payload & Embedding into Image...\033[0m")
    payload = serialize_payload(otp_cipher, elgamal_cipher)
    StegoEngine.hide_data("demo_cover.png", "demo_stego.png", payload)
    print("    Payload successfully hidden in 'demo_stego.png'.")

    print("\n\033[94m--- Receiver Extraction ---\033[0m")
    print("\033[93m[*] 6. Extracting payload from Image...\033[0m")
    extracted_payload = StegoEngine.extract_data("demo_stego.png")
    
    print("\n\033[93m[*] 7. Deserializing Payload...\033[0m")
    extracted_otp_cipher, extracted_elgamal_cipher = deserialize_payload(extracted_payload)
    
    print("\n\033[93m[*] 8. Decrypting OTP Key with ElGamal...\033[0m")
    decrypted_otp_key = elgamal.decrypt(extracted_elgamal_cipher, priv_key)
    print(f"    Decrypted OTP Key: {decrypted_otp_key.hex()}")

    print("\n\033[93m[*] 9. Decrypting Message with OTP...\033[0m")
    decrypted_msg = OTPEngine.decrypt(extracted_otp_cipher, decrypted_otp_key)
    print(f"\033[92m[+] Decrypted Message:\033[0m {decrypted_msg}")

    assert msg == decrypted_msg, "Pipeline Failed: Messages do not match!"
    print("\n\033[92m[SUCCESS] Demo completed. Messages match perfectly.\033[0m")

    # Cleanup
    os.remove("demo_cover.png")
    if os.path.exists("demo_stego.png"):
        os.remove("demo_stego.png")

def main():
    parser = argparse.ArgumentParser(description="CNS Project")
    parser.add_argument('--demo', action='store_true', help="Run CLI demo walkthrough")
    args = parser.parse_args()

    if args.demo:
        run_demo()
    else:
        import tkinter as tk
        from ui.app_gui import CNSApp
        root = tk.Tk()
        app = CNSApp(root)
        root.mainloop()

if __name__ == '__main__':
    main()
