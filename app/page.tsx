"use client";

import { useState, useEffect } from "react";

export default function Dashboard() {
  const API = "http://127.0.0.1:8000";
  const CLIENT = "test123";

  const [knowledge, setKnowledge] = useState("");
  const [pdf, setPdf] = useState<File | null>(null);

  const [search, setSearch] = useState("");
  const [chunks, setChunks] = useState<any[]>([]);

  const [chatMessage, setChatMessage] = useState("");
  const [chatReply, setChatReply] = useState("");

  const [editingChunk, setEditingChunk] = useState<any>(null);
  const [editedContent, setEditedContent] = useState("");
  const [chunksUsed, setChunksUsed] = useState<any[]>([]);
  /* ------------------------------
     LOAD KNOWLEDGE
  ------------------------------ */

  const loadChunks = async () => {
    const res = await fetch(`${API}/knowledge/list?phone_number_id=${CLIENT}`);

    const data = await res.json();
    setChunks(data);
  };

  useEffect(() => {
    loadChunks();
  }, []);

  /* ------------------------------
     UPLOAD TEXT KNOWLEDGE
  ------------------------------ */

  const uploadKnowledge = async () => {
    const form = new FormData();
    form.append("phone_number_id", CLIENT);
    form.append("text", knowledge);

    const res = await fetch(`${API}/knowledge/text`, {
      method: "POST",
      body: form,
    });

    if (res.ok) {
      alert("Knowledge uploaded");
      setKnowledge("");
      loadChunks();
    }
  };

  /* ------------------------------
     UPLOAD PDF
  ------------------------------ */

  const uploadPDF = async () => {
    if (!pdf) return;

    const form = new FormData();
    form.append("phone_number_id", CLIENT);
    form.append("file", pdf);

    const res = await fetch(`${API}/knowledge/pdf`, {
      method: "POST",
      body: form,
    });

    if (res.ok) {
      alert("PDF uploaded");
      loadChunks();
    }
  };

  /* ------------------------------
     SEARCH CHUNKS
  ------------------------------ */

  const searchChunks = async () => {
    const res = await fetch(
      `${API}/knowledge/search?phone_number_id=${CLIENT}&query=${search}`,
    );

    const data = await res.json();
    setChunks(data);
  };

  /* ------------------------------
     DELETE CHUNK
  ------------------------------ */

  const deleteChunk = async (id: string) => {
    await fetch(`${API}/knowledge/chunk/${id}`, {
      method: "DELETE",
    });

    loadChunks();
  };

  /* ------------------------------
     UPDATE CHUNK
  ------------------------------ */

  const updateChunk = async () => {
    await fetch(
      `${API}/knowledge/chunk/${editingChunk.id}?content=${encodeURIComponent(editedContent)}`,
      { method: "PUT" },
    );

    setEditingChunk(null);
    loadChunks();
  };

  /* ------------------------------
     TEST CHAT
  ------------------------------ */

  const sendMessage = async () => {
    const res = await fetch(`${API}/test/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone_number_id: CLIENT,
        message: chatMessage,
      }),
    });

    const data = await res.json();

    setChatReply(data.reply);
    setChunksUsed(data.chunks_used || []);
  };

  return (
    <div className="p-10 max-w-5xl mx-auto space-y-12">
      <h1 className="text-3xl font-bold">AI Chatbot Admin Dashboard</h1>

      {/* --------------------------------
         TEXT KNOWLEDGE
      -------------------------------- */}

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Add Knowledge (Text)</h2>

        <textarea
          className="w-full border p-3 rounded"
          rows={5}
          placeholder="Paste company knowledge..."
          value={knowledge}
          onChange={(e) => setKnowledge(e.target.value)}
        />

        <button
          className="bg-black text-white px-4 py-2 rounded"
          onClick={uploadKnowledge}
        >
          Upload Knowledge
        </button>
      </div>

      {/* --------------------------------
         PDF UPLOAD
      -------------------------------- */}

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Upload PDF</h2>

        <input
          type="file"
          onChange={(e) => setPdf(e.target.files?.[0] || null)}
        />

        <button
          className="bg-black text-white px-4 py-2 rounded"
          onClick={uploadPDF}
        >
          Upload PDF
        </button>
      </div>

      {/* --------------------------------
         SEARCH KNOWLEDGE
      -------------------------------- */}

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Knowledge Base</h2>

        <div className="flex gap-2">
          <input
            className="border p-2 rounded w-full"
            placeholder="Search knowledge..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            className="bg-blue-600 text-white px-4 rounded"
            onClick={searchChunks}
          >
            Search
          </button>

          <button className="bg-gray-300 px-4 rounded" onClick={loadChunks}>
            Reset
          </button>
        </div>

        <div className="space-y-3">
          {chunks.map((c) => (
            <div key={c.id} className="border rounded p-4 bg-gray-50">
              <div className="text-sm text-gray-500 mb-1">
                Source: {c.source}
              </div>

              <div className="mb-3">{c.content}</div>

              <div className="flex gap-2">
                <button
                  className="bg-yellow-500 text-white px-3 py-1 rounded"
                  onClick={() => {
                    setEditingChunk(c);
                    setEditedContent(c.content);
                  }}
                >
                  Edit
                </button>

                <button
                  className="bg-red-600 text-white px-3 py-1 rounded"
                  onClick={() => deleteChunk(c.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --------------------------------
         EDIT MODAL
      -------------------------------- */}

      {editingChunk && (
        <div className="border p-6 rounded bg-white shadow-lg">
          <h3 className="text-lg font-semibold mb-2">Edit Knowledge</h3>

          <textarea
            className="w-full border p-3 rounded"
            rows={5}
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
          />

          <div className="flex gap-3 mt-3">
            <button
              className="bg-green-600 text-white px-4 py-2 rounded"
              onClick={updateChunk}
            >
              Save
            </button>

            <button
              className="bg-gray-400 px-4 py-2 rounded"
              onClick={() => setEditingChunk(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* --------------------------------
         CHAT TESTER
      -------------------------------- */}

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Chat Test</h2>

        <input
          className="border p-3 rounded w-full"
          placeholder="Ask something..."
          value={chatMessage}
          onChange={(e) => setChatMessage(e.target.value)}
        />

        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={sendMessage}
        >
          Send
        </button>

        {chatReply && (
          <div className="border rounded p-4 bg-gray-100">
            <b>AI:</b> {chatReply}
          </div>
        )}
        {chunksUsed.length > 0 && (
          <div className="border rounded p-4 bg-gray-100 mt-3">
            <b>Retrieved Chunks:</b>

            {chunksUsed.map((c, i) => (
              <div key={i} className="mt-2 p-2 bg-white border rounded">
                {c.content}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
