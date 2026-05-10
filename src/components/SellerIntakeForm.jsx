import { useState } from "react";
import axios from "axios";

function SellerIntakeForm() {
  const [formData, setFormData] = useState({
    seller_id: 1,
    product_name: "",
    category: "",
    brand: "",
    condition: "",
    expected_price: "",
  });

  const [message, setMessage] = useState("");
  const [createdIntakeId, setCreatedIntakeId] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setCreatedIntakeId(null);

    try {
      const payload = {
        ...formData,
        expected_price: Number(formData.expected_price),
      };

      const response = await axios.post(
        "http://127.0.0.1:8000/api/v1/seller/intake",
        payload
      );

      setCreatedIntakeId(response.data.id);
      setMessage("Product submitted successfully.");
      setFormData({
        seller_id: 1,
        product_name: "",
        category: "",
        brand: "",
        condition: "",
        expected_price: "",
      });
    } catch (error) {
      console.error(error);
      setMessage("Failed to submit product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "30px auto",
        background: "#ffffff",
        color: "#111",
        padding: "24px",
        borderRadius: "14px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>Seller Product Submission</h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "12px" }}>
          <label>Product Name</label>
          <input
            type="text"
            name="product_name"
            value={formData.product_name}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label>Category</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label>Brand</label>
          <input
            type="text"
            name="brand"
            value={formData.brand}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label>Condition</label>
          <select
            name="condition"
            value={formData.condition}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">Select condition</option>
            <option value="new">New</option>
            <option value="like_new">Like New</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
          </select>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label>Expected Price</label>
          <input
            type="number"
            name="expected_price"
            value={formData.expected_price}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            background: "#111827",
            color: "white",
            border: "none",
            padding: "12px 18px",
            borderRadius: "10px",
            cursor: "pointer",
            width: "100%",
            fontSize: "16px",
          }}
        >
          {loading ? "Submitting..." : "Submit Product"}
        </button>
      </form>

      {message && (
        <p style={{ marginTop: "16px", fontWeight: "bold" }}>{message}</p>
      )}

      {createdIntakeId && (
        <p style={{ marginTop: "8px", color: "green" }}>
          Intake ID: {createdIntakeId}
        </p>
      )}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginTop: "6px",
  borderRadius: "8px",
  border: "1px solid #ccc",
  fontSize: "14px",
  boxSizing: "border-box",
};

export default SellerIntakeForm;