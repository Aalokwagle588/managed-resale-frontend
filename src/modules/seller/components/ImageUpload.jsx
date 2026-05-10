import { useEffect, useMemo, useState } from "react";
import { uploadImage } from "../services/sellerApi";

function ImageUpload({ intakeId }) {
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const filePreview = useMemo(() => {
    if (!file) {
      return null;
    }

    return {
      url: URL.createObjectURL(file),
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
    };
  }, [file]);

  useEffect(() => {
    return () => {
      if (filePreview?.url) {
        URL.revokeObjectURL(filePreview.url);
      }
    };
  }, [filePreview]);

  const handleUpload = async () => {
    if (!file) {
      setMsg("Please choose one clear product image before uploading.");
      return;
    }

    setLoading(true);
    setMsg("");

    const formData = new FormData();
    formData.append("intake_id", intakeId);
    formData.append("file", file);

    try {
      await uploadImage(formData);
      setMsg("Product photo uploaded successfully. Your submission now has the visual context needed for review.");
      setFile(null);
    } catch (err) {
      console.error(err);
      setMsg(err.response?.data?.detail || "Image upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={card}>
      <div style={uploadPanel}>
        <div style={uploadHeader}>
          <div style={uploadBadge}>Photo quality matters</div>
          <p style={uploadHint}>
            Upload one clear image first. Good lighting and multiple angles usually improve valuation confidence.
          </p>
        </div>

        <label style={dropzone}>
          {filePreview ? (
            <div style={previewState}>
              <img src={filePreview.url} alt={filePreview.name} style={previewImage} />
              <div style={previewMeta}>
                <strong style={fileName}>{filePreview.name}</strong>
                <span style={fileSize}>{filePreview.size}</span>
                <span style={changeImageText}>Choose another image if needed</span>
              </div>
            </div>
          ) : (
            <div style={emptyUploadState}>
              <div style={iconWrap}>+</div>
              <h4 style={title}>Choose a product photo</h4>
              <p style={subtitle}>
                Add a sharp image showing the real condition of the product. Natural lighting and clean backgrounds help.
              </p>
              <span style={browseButton}>Browse Image</span>
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
            style={hiddenInput}
          />
        </label>
      </div>

      <div style={sidePanel}>
        <div style={metaCard}>
          <p style={metaLabel}>Linked submission</p>
          <p style={metaValue}>#{intakeId}</p>
        </div>

        <div style={metaCard}>
          <p style={metaLabel}>Upload checklist</p>
          <div style={checklist}>
            <ChecklistItem text="Use a real product photo, not a screenshot." />
            <ChecklistItem text="Show the main surface clearly." />
            <ChecklistItem text="Capture visible wear honestly." />
          </div>
        </div>

        <button onClick={handleUpload} style={uploadButton} disabled={loading}>
          {loading ? "Uploading..." : "Upload Photo"}
        </button>

        {msg && (
          <div
            style={{
              ...messageBox,
              ...(msg.toLowerCase().includes("successfully") || msg.toLowerCase().includes("visual context")
                ? successBox
                : errorBox),
            }}
          >
            {msg}
          </div>
        )}
      </div>
    </div>
  );
}

function ChecklistItem({ text }) {
  return (
    <div style={checkItem}>
      <span style={checkDot} />
      <span style={checkText}>{text}</span>
    </div>
  );
}

const card = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "20px",
};

const uploadPanel = {
  display: "grid",
  gap: "14px",
};

const uploadHeader = {
  display: "grid",
  gap: "8px",
};

const uploadBadge = {
  display: "inline-flex",
  alignItems: "center",
  width: "fit-content",
  minHeight: "30px",
  padding: "0 12px",
  borderRadius: "999px",
  background: "rgba(99, 91, 255, 0.12)",
  color: "#4F46E5",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
};

const uploadHint = {
  margin: 0,
  color: "#64748B",
  fontSize: "14px",
  lineHeight: 1.75,
};

const dropzone = {
  minHeight: "320px",
  borderRadius: "24px",
  padding: "22px",
  border: "1px dashed #CBD5E1",
  background: "radial-gradient(circle at top, rgba(99, 91, 255, 0.08), transparent 38%), #F8FAFC",
  display: "grid",
  cursor: "pointer",
};

const emptyUploadState = {
  display: "grid",
  alignContent: "center",
  justifyItems: "start",
  gap: "12px",
};

const previewState = {
  display: "grid",
  gap: "16px",
  alignContent: "start",
};

const previewImage = {
  width: "100%",
  height: "220px",
  borderRadius: "20px",
  objectFit: "cover",
  background: "#FFFFFF",
  border: "1px solid #E2E8F0",
};

const previewMeta = {
  display: "grid",
  gap: "6px",
};

const iconWrap = {
  width: "54px",
  height: "54px",
  borderRadius: "18px",
  display: "grid",
  placeItems: "center",
  background: "linear-gradient(135deg, #635BFF 0%, #14B8A6 100%)",
  color: "#FFFFFF",
  fontSize: "32px",
  lineHeight: 1,
};

const title = {
  margin: 0,
  fontSize: "24px",
  color: "#0F172A",
};

const subtitle = {
  margin: 0,
  color: "#64748B",
  lineHeight: 1.75,
  maxWidth: "520px",
};

const browseButton = {
  marginTop: "4px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "46px",
  padding: "0 18px",
  borderRadius: "16px",
  background: "#0F172A",
  color: "#FFFFFF",
  fontWeight: 800,
};

const hiddenInput = {
  display: "none",
};

const fileName = {
  color: "#0F172A",
  fontWeight: 800,
  lineHeight: 1.5,
  wordBreak: "break-word",
};

const fileSize = {
  color: "#64748B",
  fontSize: "13px",
};

const changeImageText = {
  color: "#4F46E5",
  fontSize: "13px",
  fontWeight: 700,
};

const sidePanel = {
  display: "grid",
  gap: "14px",
  alignContent: "start",
};

const metaCard = {
  borderRadius: "20px",
  padding: "18px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 12px 26px rgba(15, 23, 42, 0.04)",
};

const metaLabel = {
  margin: 0,
  fontSize: "12px",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: "#64748B",
  fontWeight: 800,
};

const metaValue = {
  margin: "8px 0 0",
  fontSize: "28px",
  fontWeight: 900,
  color: "#0F172A",
  letterSpacing: "-0.03em",
};

const checklist = {
  display: "grid",
  gap: "10px",
  marginTop: "12px",
};

const checkItem = {
  display: "grid",
  gridTemplateColumns: "10px minmax(0, 1fr)",
  gap: "10px",
  alignItems: "start",
};

const checkDot = {
  width: "8px",
  height: "8px",
  borderRadius: "999px",
  background: "#14B8A6",
  marginTop: "6px",
};

const checkText = {
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.65,
};

const uploadButton = {
  border: "none",
  borderRadius: "16px",
  minHeight: "52px",
  padding: "0 18px",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "15px",
  cursor: "pointer",
  boxShadow: "0 18px 30px rgba(99, 91, 255, 0.18)",
};

const messageBox = {
  padding: "14px 16px",
  borderRadius: "18px",
  fontWeight: 700,
  fontSize: "14px",
  lineHeight: 1.65,
};

const successBox = {
  background: "rgba(20, 184, 166, 0.12)",
  border: "1px solid rgba(20, 184, 166, 0.18)",
  color: "#0F766E",
};

const errorBox = {
  background: "rgba(248, 113, 113, 0.12)",
  border: "1px solid rgba(248, 113, 113, 0.18)",
  color: "#B91C1C",
};

export default ImageUpload;
