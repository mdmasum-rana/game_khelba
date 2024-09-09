"use client";

import { useState } from "react";

interface TournamentRequest {
  title: string;
  description: string;
  banner: string;
  rules: string;
  prizePool: number;
  winnerPrices: { position: number; amount: number }[];
  perKill: number;
  entryFee: number;
  maxPlayers: number;
  type: "SOLO" | "DUO" | "SQUAD";
  map?: string;
  platform?: string;
  version?: string;
  matchType?: string;
  status?: string;
  ongoingAt: string;
  startAt: string;
  gameId: string;
  creatorId: string;
}

const TournamentCreate = () => {
  const [formData, setFormData] = useState<TournamentRequest>({
    title: "",
    description: "",
    banner: "",
    rules: "",
    prizePool: 0,
    winnerPrices: [{ position: 1, amount: 0 }],
    perKill: 0,
    entryFee: 0,
    maxPlayers: 0,
    type: "SOLO",
    map: "",
    platform: "",
    version: "",
    matchType: "",
    status: "",
    ongoingAt: "",
    startAt: "",
    gameId: "",
    creatorId:""
  });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const { name, value } = e.target;
    const updatedWinnerPrices = [...formData.winnerPrices];
    updatedWinnerPrices[index] = { ...updatedWinnerPrices[index], [name]: value };
    setFormData(prev => ({
      ...prev,
      winnerPrices: updatedWinnerPrices
    }));
  };

  const addWinnerPrice = () => {
    setFormData(prev => ({
      ...prev,
      winnerPrices: [...prev.winnerPrices, { position: prev.winnerPrices.length + 1, amount: 0 }]
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formattedFormData = {
    ...formData,
    prizePool: parseFloat(formData.prizePool),
    perKill: parseFloat(formData.perKill),
    entryFee: parseFloat(formData.entryFee),
    maxPlayers: parseInt(formData.maxPlayers, 10),
    winnerPrices: formData.winnerPrices.map(wp => ({
      position: parseInt(wp.position, 10),
      amount: parseFloat(wp.amount),
    })),
  };

    try {
      const response = await fetch("https://game-khelba.vercel.app/api/tournaments/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "qwer", // Replace with your API key or use a dynamic method to get it
          "x-creator-id": formData.creatorId // Replace with your creator ID or use a dynamic method to get it
        },
        body: JSON.stringify(formattedFormData),
      });

      const result = await response.json();

      if (response.ok) {
        setSuccess("Tournament created successfully.");
        setError(null);
        // Redirect to a success page or wherever needed
      } else {
        setSuccess(null);
        setError(result.message);
      }
    } catch (err) {
      setSuccess(null);
      setError("An error occurred while creating the tournament.");
    }
  };

  return (
    <div>
      <h1>Create Tournament</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {success && <p style={{ color: "green" }}>{success}</p>}
      <form onSubmit={handleSubmit}>
        <label>
          Title:
          <input type="text" name="title" value={formData.title} onChange={handleChange} required />
        </label>
        <label>
          Description:
          <textarea name="description" value={formData.description} onChange={handleChange} required />
        </label>
        <label>
          Banner URL:
          <input type="text" name="banner" value={formData.banner} onChange={handleChange} required />
        </label>
        <label>
          Rules:
          <textarea name="rules" value={formData.rules} onChange={handleChange} required />
        </label>
        <label>
          Prize Pool:
          <input type="number" name="prizePool" value={formData.prizePool} onChange={handleChange} required />
        </label>
        {formData.winnerPrices.map((winnerPrice, index) => (
          <div key={index}>
            <label>
              Winner Position:
              <input
                type="number"
                name="position"
                value={winnerPrice.position}
                onChange={(e) => handleArrayChange(e, index)}
                required
              />
            </label>
            <label>
              Winner Amount:
              <input
                type="number"
                name="amount"
                value={winnerPrice.amount}
                onChange={(e) => handleArrayChange(e, index)}
                required
              />
            </label>
          </div>
        ))}
        <button type="button" onClick={addWinnerPrice}>Add Winner Price</button>
        <label>
          Per Kill:
          <input type="number" name="perKill" value={formData.perKill} onChange={handleChange} required />
        </label>
        <label>
          Entry Fee:
          <input type="number" name="entryFee" value={formData.entryFee} onChange={handleChange} required />
        </label>
        <label>
          Max Players:
          <input type="number" name="maxPlayers" value={formData.maxPlayers} onChange={handleChange} required />
        </label>
        <label>
          Type:
          <select name="type" value={formData.type} onChange={handleChange} required>
            <option value="SOLO">SOLO</option>
            <option value="DUO">DUO</option>
            <option value="SQUAD">SQUAD</option>
          </select>
        </label>
        <label>
          Map:
          <input type="text" name="map" value={formData.map || ""} onChange={handleChange} />
        </label>
        <label>
          Platform:
          <input type="text" name="platform" value={formData.platform || ""} onChange={handleChange} />
        </label>
        <label>
          Version:
          <input type="text" name="version" value={formData.version || ""} onChange={handleChange} />
        </label>
        <label>
          Match Type:
          <input type="text" name="matchType" value={formData.matchType || ""} onChange={handleChange} />
        </label>
        <label>
          Status:
          <input type="text" name="status" value={formData.status || ""} onChange={handleChange} />
        </label>
        <label>
          Ongoing At:
          <input type="datetime-local" name="ongoingAt" value={formData.ongoingAt} onChange={handleChange} required />
        </label>
        <label>
          Start At:
          <input type="datetime-local" name="startAt" value={formData.startAt} onChange={handleChange} required />
        </label>
        <label>
          Game ID:
          <input type="text" name="gameId" value={formData.gameId} onChange={handleChange} required />
        </label>
        <label>
          Creator ID:
          <input type="text" name="creatorId" value={formData.creatorId} onChange={handleChange} required />
        </label>
        <button type="submit">Create Tournament</button>
      </form>
    </div>
  );
};

export default TournamentCreate;
