import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import "./ImageStudioModal.css";

function ImageStudioModal({ isOpen, onClose, initialCaption, topic }) {
  const navigate = useNavigate();
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [stylePreset, setStylePreset] = useState("ILLUSTRATION");
  const [colorPalette, setColorPalette] = useState("VIBRANT");
  
  const [prompt, setPrompt] = useState(`Create a professional, modern infographic for a social media post about '${topic}', focusing on the theme: 'SAAMI AI: Draft, Design, Publish!'. Make it colorful, illustrative, and include a happy student and icons.`);
  const [caption, setCaption] = useState(initialCaption);

  const generateImages = (topicText, style, color) => {
    const seed = Math.floor(Math.random() * 100000);
    return [
      `https://image.pollinations.ai/prompt/${encodeURIComponent(`${style} visual for ${topicText || 'social media'}, ${color} color scheme, vector illustration, high resolution`)}?width=1080&height=1080&seed=${seed + 1}&nologo=true`,
      `https://image.pollinations.ai/prompt/${encodeURIComponent(`${style} social graphic for ${topicText || 'social media'}, ${color} aesthetic, modern typography`)}?width=1080&height=1080&seed=${seed + 2}&nologo=true`,
      `https://image.pollinations.ai/prompt/${encodeURIComponent(`${style} branding visual about ${topicText || 'social media'}, ${color} tones, creative poster`)}?width=1080&height=1080&seed=${seed + 3}&nologo=true`,
      `https://image.pollinations.ai/prompt/${encodeURIComponent(`${style} digital artwork for ${topicText || 'social media'}, ${color} palette, studio lighting`)}?width=1080&height=1080&seed=${seed + 4}&nologo=true`,
    ];
  };

  const [thumbnails, setThumbnails] = useState(() =>
    generateImages(topic, stylePreset, colorPalette)
  );
  const [selectedImage, setSelectedImage] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleRegenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setThumbnails(generateImages(prompt || topic, stylePreset, colorPalette));
      setSelectedImage(0);
      setIsGenerating(false);
    }, 800);
  };

  const handleSaveAndPublish = () => {
    // Save to localStorage or backend
    const savedData = {
      image: thumbnails[selectedImage],
      caption,
      topic
    };
    localStorage.setItem("saamiLatestAIContent", JSON.stringify({
      ...JSON.parse(localStorage.getItem("saamiLatestAIContent") || "{}"),
      ...savedData,
      image: { url: thumbnails[selectedImage] }
    }));
    onClose();
    navigate("/visual-content"); // Or wherever it should go
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content studio-modal">
        {/* LEFT COLUMN */}
        <div className="studio-left">
          <h2 className="studio-title">VIBRANT IMAGE STUDIO</h2>
          
          <div className="studio-section">
            <label>DESCRIBE YOUR VISUAL</label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows="4"
              className="studio-textarea"
            />
          </div>

          <div className="studio-controls-grid">
            <div className="control-group">
              <label>ASPECT RATIO</label>
              <div className="pill-group">
                {['1:1', '16:9', '9:16'].map(ratio => (
                  <button 
                    key={ratio} 
                    className={`pill-btn ${aspectRatio === ratio ? 'active' : ''}`}
                    onClick={() => setAspectRatio(ratio)}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="control-group">
              <label>STYLE PRESET</label>
              <div className="pill-group">
                {['ILLUSTRATION', 'PHOTOREAL', 'POP ART'].map(style => (
                  <button 
                    key={style} 
                    className={`pill-btn ${stylePreset === style ? 'active' : ''}`}
                    onClick={() => setStylePreset(style)}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label>COLOR PALETTE</label>
              <div className="pill-group">
                {['PASTEL', 'VIBRANT', 'MONO'].map(color => (
                  <button 
                    key={color} 
                    className={`pill-btn ${colorPalette === color ? 'active' : ''}`}
                    onClick={() => setColorPalette(color)}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="studio-section">
            <label>GENERATED VISUAL</label>
            <div className="thumbnail-grid">
              {thumbnails.map((thumb, idx) => (
                <div 
                  key={idx} 
                  className={`thumbnail-box ${selectedImage === idx ? 'selected' : ''}`}
                  onClick={() => setSelectedImage(idx)}
                >
                  <img src={thumb} alt={`Generated ${idx}`} />
                </div>
              ))}
            </div>
            <button className="regenerate-btn" onClick={handleRegenerate} disabled={isGenerating}>
              {isGenerating ? "GENERATING..." : "↻ REGENERATE IMAGE"}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="studio-right">
          <div className="studio-right-header">
            <h3>Visual Content Preview</h3>
            <span className="badge">✨ Visual Generated</span>
          </div>

          <div className="preview-container">
            <img src={thumbnails[selectedImage]} alt="Selected Visual" className="main-preview-img" />
            <div className="selected-indicator">✓ Selected Visual</div>
          </div>

          <div className="caption-builder">
            <label>CAPTION BUILDER</label>
            <div className="caption-box">
              <textarea 
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows="4"
              />
              <button className="copy-btn" onClick={() => navigator.clipboard.writeText(caption)}>Copy</button>
            </div>
          </div>

          <div className="modal-actions">
            <button className="text-only-btn" onClick={onClose}>
              ≡ USE TEXT ONLY
            </button>
            <button className="save-publish-btn" onClick={handleSaveAndPublish}>
              + SAVE & PUBLISH
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ImageStudioModal;
