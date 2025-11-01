import React, { useState } from "react";

const courses = {
  medical: { minMarks: 85, description: "Medical Field (MBBS, BDS, Nursing)" },
  pharmacy: { minMarks: 75, description: "Pharmacy Field (BPharm, DPharm)" },
  agriculture: { minMarks: 70, description: "Agriculture Field (BSc Agriculture, Agricultural Engineering)" },
  engineering: { minMarks: 75, description: "Engineering Field (BE, BTech)" },
  ba: { minMarks: 50, description: "Bachelor of Arts (BA)" },
  bsc: { minMarks: 70, description: "Bachelor of Science (BSc)" },
  bca: { minMarks: 65, description: "Bachelor of Computer Applications (BCA)" },
  bcom: { minMarks: 60, description: "Bachelor of Commerce (BCom)" },
};

const domains = Object.keys(courses);

const Chatbot = () => {
  const [chatLog, setChatLog] = useState([
    { from: "bot", text: "Welcome to the Admission Chatbot! Please enter your PU marks (%)" },
  ]);
  const [step, setStep] = useState("marks");
  const [marks, setMarks] = useState(null);
  const [domain, setDomain] = useState(null);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", file_link: "" });

  const addMessage = (from, text) => setChatLog((prev) => [...prev, { from, text }]);

  const handleUserInput = (input) => {
    if (step === "marks") {
      const num = parseInt(input);
      if (isNaN(num) || num < 0 || num > 100) {
        addMessage("bot", "Please enter a valid score between 0 and 100.");
        return;
      }
      setMarks(num);
      addMessage("user", input);
      addMessage("bot", `You entered ${num}%. Which degree are you interested in? (${domains.join(", ")})`);
      setStep("domain");
      return;
    }

    if (step === "domain") {
      const userDomain = input.toLowerCase();
      if (!domains.includes(userDomain)) {
        addMessage("bot", "Please choose a valid degree from the list.");
        return;
      }
      setDomain(userDomain);
      addMessage("user", input);

      const course = courses[userDomain];
      if (marks >= course.minMarks) {
        addMessage("bot", `You are eligible for the ${course.description}. Would you like to fill the admission form? (yes/no)`);
        setStep("formPrompt");
      } else {
        addMessage("bot", `You are not eligible for ${course.description} with ${marks}%. Please choose another degree.`);
      }
      return;
    }

    if (step === "formPrompt") {
      const ans = input.toLowerCase();
      if (ans === "yes") {
        addMessage("user", input);
        addMessage("bot", "Great! Please fill in your details.");
        setStep("form");
      } else if (ans === "no") {
        addMessage("user", input);
        addMessage("bot", "Okay, please choose another degree.");
        addMessage("bot", `Which degree are you interested in? (${domains.join(", ")})`);
        setStep("domain");
      } else {
        addMessage("bot", "Please answer with 'yes' or 'no'.");
      }
      return;
    }
  };

  // This sends JSON to Flask backend
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.file_link) {
      alert("All fields including file link are required.");
      return;
    }

    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      marks: marks,
      selected_course: domain,
      file_link: formData.file_link
    };

    try {
      const response = await fetch("http://localhost:5000/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        addMessage("bot", "Thank you for submitting your details! Your application is saved.");
        setStep("done");
      } else {
        addMessage("bot", "There was an error submitting your form. Please try again later.");
      }
    } catch (error) {
      addMessage("bot", "Network error. Please try again later.");
    }
  };

  return (
    <div
      className="chatbot-container"
      style={{
        maxWidth: "600px",
        margin: "2rem auto",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        boxShadow: "0 0 15px rgba(0,0,0,0.1)",
        borderRadius: "10px",
        padding: "20px",
        backgroundColor: "#fff",
      }}
    >
      <h1 style={{ fontWeight: "bold", textAlign: "center", marginBottom: "20px" }}>Admission Chatbot</h1>

      <div className="chat-log" style={{ minHeight: "300px", overflowY: "auto", marginBottom: "1rem" }}>
        {chatLog.map((msg, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: msg.from === "bot" ? "flex-start" : "flex-end",
              marginBottom: "8px",
            }}
          >
            <div
              style={{
                backgroundColor: msg.from === "bot" ? "#f0f0f0" : "#007bff",
                color: msg.from === "bot" ? "#000" : "#fff",
                padding: "10px 14px",
                borderRadius: "15px",
                maxWidth: "75%",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {step !== "form" && step !== "done" && <ChatInput onSend={handleUserInput} />}

      {step === "form" && (
        <form onSubmit={handleFormSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <input
            type="text"
            placeholder="Full Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="File Link (Google Drive, etc)"
            value={formData.file_link}
            onChange={e => setFormData({ ...formData, file_link: e.target.value })}
            required
          />
          <button type="submit" style={{ backgroundColor: "#007bff", color: "white", padding: "10px", borderRadius: "5px", border: "none" }}>
            Submit
          </button>
        </form>
      )}

      {step === "done" && (
        <div style={{ textAlign: "center", marginTop: "20px", color: "#28a745" }}>
          Admission process completed. Thank you!
        </div>
      )}
    </div>
  );
};

const ChatInput = ({ onSend }) => {
  const [input, setInput] = React.useState("");
  const handleSend = () => {
    if (input.trim() !== "") {
      onSend(input.trim());
      setInput("");
    }
  };
  return (
    <div style={{ display: "flex" }}>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
        placeholder="Type your response..."
        style={{ flex: 1, padding: "10px", borderRadius: "5px 0 0 5px", border: "1px solid #ccc" }}
      />
      <button
        onClick={handleSend}
        style={{ padding: "10px 20px", borderRadius: "0 5px 5px 0", backgroundColor: "#007bff", color: "#fff", border: "none" }}
      >
        Send
      </button>
    </div>
  );
};

export default Chatbot;
