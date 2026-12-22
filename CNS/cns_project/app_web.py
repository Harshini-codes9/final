import streamlit as st
import os
import tempfile
import numpy as np
from PIL import Image
from core.otp_engine import OTPEngine
from core.elgamal_engine import ElGamalEngine
from core.stego_engine import StegoEngine
from core import serialize_payload, deserialize_payload

st.set_page_config(page_title="CNS Secure Pipeline", layout="wide", initial_sidebar_state="collapsed")

# Custom CSS for Apple-Style Light Theme
st.markdown("""
<style>
    /* Light Theme Base */
    .stApp { background-color: #F8FAFC; color: #0F172A; }
    
    /* Typography Overrides */
    h1, h2, h3, h4, h5, h6, .css-10trblm, .css-1qg05tj, p, div {
        color: #0F172A;
    }
    
    .main-title {
        font-size: 2.4rem;
        font-weight: 800;
        color: #1E293B;
        margin-bottom: 0.2rem;
    }
    .sub-title {
        font-size: 1.1rem;
        color: #475569;
        margin-bottom: 1.5rem;
    }
    
    /* Visual Tracker Banner */
    .tracker-box {
        background-color: #FFFFFF;
        border: 1px solid #E2E8F0;
        padding: 15px;
        border-radius: 12px;
        font-family: monospace;
        color: #334155;
        margin-bottom: 30px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        text-align: center;
        font-size: 1.1rem;
    }
    .tracker-arrow { color: #2563EB; font-weight: bold; margin: 0 10px; }
    
    /* Cards */
    .apple-card {
        background-color: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 16px;
        padding: 25px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        margin-bottom: 25px;
    }
    .card-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1E293B;
        margin-bottom: 15px;
        border-bottom: 2px solid #F1F5F9;
        padding-bottom: 10px;
    }
    
    /* Private Key Alert */
    .priv-key-alert {
        background-color: #F0FDF4;
        border-left: 6px solid #16A34A;
        padding: 20px;
        border-radius: 8px 16px 16px 8px;
        margin: 20px 0;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .priv-key-title {
        color: #16A34A;
        font-weight: 800;
        font-size: 1.3rem;
        margin-bottom: 10px;
    }
    
    /* Success Output Box */
    .plaintext-box {
        background-color: #F0FDF4;
        border: 2px solid #22C55E;
        color: #15803D;
        padding: 25px;
        border-radius: 12px;
        font-family: 'Courier New', monospace;
        font-size: 1.3rem;
        text-align: center;
        margin-top: 15px;
        font-weight: bold;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    
    /* Overriding Streamlit Buttons */
    div.stButton > button {
        background-color: #2563EB !important;
        color: white !important;
        border: none !important;
        padding: 0.75rem 1.5rem !important;
        border-radius: 8px !important;
        font-size: 1.2rem !important;
        font-weight: bold !important;
        box-shadow: 0 4px 8px rgba(37, 99, 235, 0.2) !important;
        transition: all 0.3s ease !important;
    }
    div.stButton > button:hover {
        background-color: #1D4ED8 !important;
        box-shadow: 0 6px 12px rgba(37, 99, 235, 0.3) !important;
        transform: translateY(-2px);
    }
    
    /* Custom input label sizing */
    .stTextArea label, .stFileUploader label, .stTextInput label {
        font-size: 1.1rem !important;
        font-weight: bold !important;
        color: #1E293B !important;
    }
    
    /* 1. Subtitle & Architecture Pipeline Banner */
    .pipeline-banner, .stMarkdown p, .stMarkdown span {
        font-size: 1.25rem !important;
        line-height: 1.6 !important;
        font-weight: 500 !important;
    }

    /* 2. Pipeline Stepper Arrow Text */
    .pipeline-steps {
        font-size: 1.35rem !important;
        font-weight: 700 !important;
        color: #1E3A8A !important;
        background-color: #EFF6FF !important;
        padding: 12px 18px !important;
        border-radius: 10px !important;
        border: 1px solid #BFDBFE !important;
        text-align: center !important;
        margin-bottom: 20px !important;
    }

    /* 3. Navigation Tabs (Sender / Receiver) */
    button[data-baseweb="tab"] p {
        font-size: 1.4rem !important;
        font-weight: 700 !important;
    }

    /* 4. Form Field Labels ("Secret Message:", "Upload Cover Image (PNG)") */
    div[data-testid="stWidgetLabel"] label p {
        font-size: 1.3rem !important;
        font-weight: 700 !important;
        color: #0F172A !important;
    }

    /* 5. Text Area Input Box Font Size */
    div[data-testid="stTextArea"] textarea {
        font-size: 1.25rem !important;
        line-height: 1.5 !important;
    }

    /* 6. File Uploader Text ("Upload", "200MB per file • PNG") */
    div[data-testid="stFileUploader"] section button span,
    div[data-testid="stFileUploader"] section small {
        font-size: 1.15rem !important;
        font-weight: 600 !important;
    }

    /* 7. Action Button ("Run Cryptographic Pipeline") */
    div[data-testid="stButton"] button p {
        font-size: 1.3rem !important;
        font-weight: 700 !important;
    }
</style>
""", unsafe_allow_html=True)

# Header Section
st.markdown("<div class='main-title'>CNS Multi-Tier Cryptographic Pipeline</div>", unsafe_allow_html=True)
st.markdown("<div class='sub-title'>Integrated Demonstration: One-Time Pad • ElGamal Cryptosystem • LSB Steganography</div>", unsafe_allow_html=True)

st.markdown("""
<div class='pipeline-steps'>
    [Plaintext Message] ➔ [1. OTP XOR Encryption] ➔ [2. ElGamal Key Encapsulation] ➔ [3. LSB Image Embedding] ➔ [Stego PNG]
</div>
""", unsafe_allow_html=True)

tab1, tab2 = st.tabs(["Sender (Encrypt & Embed)", "Receiver (Extract & Decrypt)"])

with tab1:
    col_input, col_telemetry = st.columns([1, 1.2], gap="large")
    
    with col_input:
        msg_input = st.text_area("Secret Message:", height=200, placeholder="Type your highly confidential message here...")
        cover_file = st.file_uploader("Upload Cover Image (PNG)", type=["png"])
        st.markdown("<br>", unsafe_allow_html=True)
        run_btn = st.button("🚀 Run Pipeline", use_container_width=True)
        
    if run_btn:
        if not msg_input or not cover_file:
            st.warning("⚠️ Please provide both a secret message and a cover image.")
        else:
            msg_bytes = msg_input.encode('utf-8')
            
            with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as tmp_cover:
                tmp_cover.write(cover_file.read())
                cover_path = tmp_cover.name
            out_path = cover_path.replace(".png", "_stego.png")
            
            with st.spinner("Processing cryptographic pipeline..."):
                try:
                    # OTP
                    otp_key = OTPEngine.generate_key(len(msg_bytes))
                    otp_cipher = OTPEngine.encrypt(msg_bytes, otp_key)
                    
                    # ElGamal
                    elgamal = ElGamalEngine()
                    pub_key, priv_key = elgamal.generate_keys()
                    p, g, h = pub_key
                    elgamal_cipher = elgamal.encrypt(otp_key, h)
                    
                    # Stego
                    payload = serialize_payload(otp_cipher, elgamal_cipher)
                    StegoEngine.hide_data(cover_path, out_path, payload)
                    
                    # Calculate Stats
                    img = Image.open(cover_path).convert('RGB')
                    img_arr = np.array(img)
                    max_capacity_bits = img_arr.size
                    payload_bits = len(payload) * 8
                    utilization = (payload_bits / max_capacity_bits) * 100
                    
                    # Populate Right Column (Telemetry)
                    with col_telemetry:
                        # Card 1: OTP
                        otp_html = f"""
                        <div class='apple-card'>
                            <div class='card-title'>Algorithm 1: One-Time Pad (Symmetric)</div>
                            <p><strong>OTP Key (Hex):</strong></p>
                            <pre style="background:#F1F5F9; padding:12px; border-radius:8px; border:1px solid #E2E8F0; word-wrap:break-word; white-space:pre-wrap;"><code>{otp_key.hex()}</code></pre>
                            <p><strong>OTP Ciphertext (Hex):</strong></p>
                            <pre style="background:#F1F5F9; padding:12px; border-radius:8px; border:1px solid #E2E8F0; word-wrap:break-word; white-space:pre-wrap;"><code>{otp_cipher.hex()}</code></pre>
                        </div>
                        """
                        st.markdown(otp_html, unsafe_allow_html=True)
                        
                        # Card 2: ElGamal
                        c1c2_html = f"c1 = {elgamal_cipher[0][0]}\\nc2 = {elgamal_cipher[0][1]}" if elgamal_cipher else "N/A"
                        elgamal_html = f"""
                        <div class='apple-card'>
                            <div class='card-title'>Algorithm 2: ElGamal Cryptosystem (Asymmetric DLP)</div>
                            <p><strong>Domain Prime (p):</strong> <code style="background:#F1F5F9; color:#0F172A; padding:2px 4px; border-radius:4px;">{p}</code></p>
                            <p><strong>Public Key (y):</strong> <code style="background:#F1F5F9; color:#0F172A; padding:2px 4px; border-radius:4px;">{h}</code></p>
                            <p><strong>Encrypted Key Chunks (c1, c2) - First Block:</strong></p>
                            <pre style="background:#F1F5F9; padding:12px; border-radius:8px; border:1px solid #E2E8F0; word-wrap:break-word; white-space:pre-wrap;"><code>{c1c2_html}</code></pre>
                        </div>
                        """
                        st.markdown(elgamal_html, unsafe_allow_html=True)
                        
                        # Card 3: Steganography
                        stego_html = f"""
                        <div class='apple-card'>
                            <div class='card-title'>Algorithm 3: LSB Steganography (Concealment)</div>
                            <p style="font-size:1.1rem;"><strong>Total Image Capacity:</strong> {max_capacity_bits:,} bits</p>
                            <p style="font-size:1.1rem;"><strong>Payload Size:</strong> {len(payload):,} bytes ({payload_bits:,} bits)</p>
                            <p style="font-size:1.1rem;"><strong>Capacity Utilization:</strong> {utilization:.2f}%</p>
                        </div>
                        """
                        st.markdown(stego_html, unsafe_allow_html=True)
                            
                except Exception as e:
                    st.error(f"Pipeline failed: {e}")
                    st.stop()
                    
            st.markdown("<hr style='border:1px solid #E2E8F0; margin:40px 0;'>", unsafe_allow_html=True)
            
            # Bottom Section
            c1, c2 = st.columns(2)
            with c1:
                st.markdown("<h3 style='text-align:center;'>Original Cover Image</h3>", unsafe_allow_html=True)
                st.image(cover_path, use_container_width=True)
            with c2:
                st.markdown("<h3 style='text-align:center;'>Stego Output Image</h3>", unsafe_allow_html=True)
                st.image(out_path, use_container_width=True)
                
            with open(out_path, "rb") as file:
                img_bytes = file.read()
                
            st.markdown("<br>", unsafe_allow_html=True)
            d1, d2, d3 = st.columns([1,2,1])
            with d2:
                st.download_button(
                    label="💾 Download Stego PNG",
                    data=img_bytes,
                    file_name="stego_image.png",
                    mime="image/png",
                    use_container_width=True
                )
            
            priv_html = f"""
            <div class='priv-key-alert'>
                <div class='priv-key-title'>🔐 Generated Private Key (x)</div>
                <p style="font-size:1.1rem; color:#15803D;">Copy this key to decrypt in the Receiver tab:</p>
                <pre style="background:#FFFFFF; border:1px solid #4ADE80; padding:15px; border-radius:8px; font-size:1.1rem; font-weight:bold; color:#15803D; word-wrap:break-word; white-space:pre-wrap;"><code>{priv_key}</code></pre>
            </div>
            """
            st.markdown(priv_html, unsafe_allow_html=True)
            
            # Cleanup
            try:
                os.remove(cover_path)
                os.remove(out_path)
            except:
                pass

with tab2:
    
    st.markdown("<div class='apple-card'>", unsafe_allow_html=True)
    st.markdown("<div class='card-title'>Step 1: Upload Stego PNG & Input Private Key</div>", unsafe_allow_html=True)
    
    col_upload, col_key = st.columns(2, gap="large")
    with col_upload:
        stego_file = st.file_uploader("Upload Stego Image (PNG)", type=["png"], key="stego_receiver")
    with col_key:
        priv_key_input = st.text_input("Enter Private Key (x)", type="password")
        st.markdown("<br>", unsafe_allow_html=True)
        extract_btn = st.button("🔓 Extract & Decrypt Message", use_container_width=True)
        
    st.markdown("</div>", unsafe_allow_html=True)
        
    if extract_btn:
        if not stego_file or not priv_key_input:
            st.warning("⚠️ Both Stego PNG and Private Key are required to decrypt.")
        else:
            try:
                priv_key = int(priv_key_input.strip())
            except ValueError:
                st.error("Invalid Private Key format. Must be an integer.")
                st.stop()
                
            with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as tmp_stego:
                tmp_stego.write(stego_file.read())
                stego_path = tmp_stego.name
                
            with st.spinner("Extracting hidden data and decrypting mathematics..."):
                try:
                    # Stego Extract
                    payload = StegoEngine.extract_data(stego_path)
                    
                    # Deserialize
                    otp_cipher, elgamal_cipher = deserialize_payload(payload)
                    
                    # ElGamal Decrypt
                    elgamal = ElGamalEngine()
                    otp_key = elgamal.decrypt(elgamal_cipher, priv_key)
                    
                    # OTP Decrypt
                    msg_bytes = OTPEngine.decrypt(otp_cipher, otp_key)
                    final_message = msg_bytes.decode('utf-8', errors='replace')
                    
                    # Output display
                    result_html = f"""
                    <div class='apple-card'>
                        <div class='card-title' style='color:#16A34A;'>✅ Header CNS1 Verified & ElGamal Key Inverted</div>
                        <p style="font-size:1.1rem;"><strong>Recovered OTP Key (Hex):</strong></p>
                        <pre style="background:#F1F5F9; padding:12px; border-radius:8px; border:1px solid #E2E8F0; word-wrap:break-word; white-space:pre-wrap;"><code>{otp_key.hex()}</code></pre>
                        
                        <p style="font-size:1.2rem; margin-top:20px;"><strong>Final Decrypted Plaintext Message:</strong></p>
                        <div class='plaintext-box'>{final_message}</div>
                    </div>
                    """
                    st.markdown(result_html, unsafe_allow_html=True)
                    
                except ValueError as ve:
                    st.error(f"Extraction Error: {ve}. Ensure you uploaded the stego image and the key is correct.")
                except Exception as e:
                    st.error(f"Critical Decryption Error: {e}")
                finally:
                    try:
                        os.remove(stego_path)
                    except:
                        pass
