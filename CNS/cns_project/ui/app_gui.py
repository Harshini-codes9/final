import tkinter as tk
from tkinter import ttk, filedialog, messagebox
from core.otp_engine import OTPEngine
from core.elgamal_engine import ElGamalEngine
from core.stego_engine import StegoEngine
from core import serialize_payload, deserialize_payload

class CNSApp:
    def __init__(self, root):
        self.root = root
        self.root.title("CNS Project: Secure Pipeline")
        self.root.geometry("850x650")

        self.elgamal = ElGamalEngine()
        self.pub_key, self.priv_key = self.elgamal.generate_keys()

        self.notebook = ttk.Notebook(root)
        self.notebook.pack(fill='both', expand=True, padx=10, pady=10)

        self.tab_sender = ttk.Frame(self.notebook)
        self.tab_receiver = ttk.Frame(self.notebook)

        self.notebook.add(self.tab_sender, text="Sender (Encrypt & Hide)")
        self.notebook.add(self.tab_receiver, text="Receiver (Extract & Decrypt)")

        self.setup_sender_tab()
        self.setup_receiver_tab()

    def setup_sender_tab(self):
        frame = self.tab_sender
        ttk.Label(frame, text="Message:").grid(row=0, column=0, sticky='w', pady=10, padx=10)
        self.msg_entry = ttk.Entry(frame, width=60)
        self.msg_entry.grid(row=0, column=1, columnspan=2, pady=10, padx=10)

        ttk.Label(frame, text="Cover Image:").grid(row=1, column=0, sticky='w', pady=5, padx=10)
        self.cover_path_var = tk.StringVar()
        ttk.Entry(frame, textvariable=self.cover_path_var, width=50, state='readonly').grid(row=1, column=1, pady=5, padx=10)
        ttk.Button(frame, text="Browse", command=self.browse_cover).grid(row=1, column=2, pady=5, padx=10)

        ttk.Label(frame, text="Output Image:").grid(row=2, column=0, sticky='w', pady=5, padx=10)
        self.out_path_var = tk.StringVar()
        ttk.Entry(frame, textvariable=self.out_path_var, width=50).grid(row=2, column=1, pady=5, padx=10)
        ttk.Button(frame, text="Browse", command=self.browse_output).grid(row=2, column=2, pady=5, padx=10)

        ttk.Button(frame, text="Run Encryption Pipeline", command=self.run_encryption_pipeline).grid(row=3, column=1, pady=20)

        self.log_text_sender = tk.Text(frame, height=20, width=90)
        self.log_text_sender.grid(row=4, column=0, columnspan=3, pady=5, padx=10)

    def setup_receiver_tab(self):
        frame = self.tab_receiver
        ttk.Label(frame, text="Stego Image:").grid(row=0, column=0, sticky='w', pady=10, padx=10)
        self.stego_path_var = tk.StringVar()
        ttk.Entry(frame, textvariable=self.stego_path_var, width=50, state='readonly').grid(row=0, column=1, pady=10, padx=10)
        ttk.Button(frame, text="Browse", command=self.browse_stego).grid(row=0, column=2, pady=10, padx=10)

        ttk.Button(frame, text="Extract & Decrypt", command=self.run_decryption_pipeline).grid(row=1, column=1, pady=20)

        self.log_text_receiver = tk.Text(frame, height=20, width=90)
        self.log_text_receiver.grid(row=2, column=0, columnspan=3, pady=5, padx=10)

    def log(self, tab, message):
        widget = self.log_text_sender if tab == "sender" else self.log_text_receiver
        widget.insert(tk.END, message + "\n")
        widget.see(tk.END)

    def browse_cover(self):
        path = filedialog.askopenfilename(filetypes=[("PNG Images", "*.png")])
        if path:
            self.cover_path_var.set(path)
            if not self.out_path_var.get():
                self.out_path_var.set(path.replace(".png", "_stego.png"))

    def browse_output(self):
        path = filedialog.asksaveasfilename(defaultextension=".png", filetypes=[("PNG Images", "*.png")])
        if path:
            self.out_path_var.set(path)

    def browse_stego(self):
        path = filedialog.askopenfilename(filetypes=[("PNG Images", "*.png")])
        if path:
            self.stego_path_var.set(path)

    def run_encryption_pipeline(self):
        msg = self.msg_entry.get().encode('utf-8')
        cover_path = self.cover_path_var.get()
        out_path = self.out_path_var.get()

        if not msg or not cover_path or not out_path:
            messagebox.showerror("Error", "Please fill in all fields.")
            return

        self.log_text_sender.delete(1.0, tk.END)
        self.log("sender", "--- Starting Encryption Pipeline ---")
        
        # 1. OTP
        otp_key = OTPEngine.generate_key(len(msg))
        otp_cipher = OTPEngine.encrypt(msg, otp_key)
        self.log("sender", f"1. OTP Key generated: {otp_key.hex()}")
        self.log("sender", f"   OTP Ciphertext: {otp_cipher.hex()}")

        # 2. ElGamal
        _, _, h = self.pub_key
        elgamal_cipher = self.elgamal.encrypt(otp_key, h)
        self.log("sender", f"2. ElGamal encrypted OTP key ({len(elgamal_cipher)} chunks).")
        self.log("sender", f"   First chunk (c1, c2): \n   c1={elgamal_cipher[0][0]}\n   c2={elgamal_cipher[0][1]}")

        # 3. Stego
        payload = serialize_payload(otp_cipher, elgamal_cipher)
        self.log("sender", f"3. Serialized payload size: {len(payload)} bytes")
        
        try:
            StegoEngine.hide_data(cover_path, out_path, payload)
            self.log("sender", f"   Successfully embedded into {out_path}")
            messagebox.showinfo("Success", "Pipeline complete! Stego image generated.")
        except Exception as e:
            self.log("sender", f"Error embedding data: {e}")
            messagebox.showerror("Error", str(e))

    def run_decryption_pipeline(self):
        stego_path = self.stego_path_var.get()
        if not stego_path:
            messagebox.showerror("Error", "Please select a stego image.")
            return

        self.log_text_receiver.delete(1.0, tk.END)
        self.log("receiver", "--- Starting Decryption Pipeline ---")
        
        try:
            # 1. Stego Extract
            payload = StegoEngine.extract_data(stego_path)
            self.log("receiver", f"1. Extracted payload size: {len(payload)} bytes")

            # Deserialize
            otp_cipher, elgamal_cipher = deserialize_payload(payload)
            self.log("receiver", f"   Parsed {len(elgamal_cipher)} ElGamal chunks and OTP ciphertext of length {len(otp_cipher)}")

            # 2. ElGamal Decrypt
            otp_key = self.elgamal.decrypt(elgamal_cipher, self.priv_key)
            self.log("receiver", f"2. ElGamal decrypted OTP key: {otp_key.hex()}")

            # 3. OTP Decrypt
            msg = OTPEngine.decrypt(otp_cipher, otp_key)
            self.log("receiver", f"3. OTP Decrypted message: {msg.decode('utf-8', errors='replace')}")
            
            messagebox.showinfo("Success", f"Decrypted Message:\n{msg.decode('utf-8', errors='replace')}")

        except Exception as e:
            self.log("receiver", f"Error during decryption: {e}")
            messagebox.showerror("Error", str(e))
