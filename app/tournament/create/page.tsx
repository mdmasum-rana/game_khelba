"use client";

import { useEffect, useState } from "react";

const CreateTournament = () => {
  // State for form fields
  const [form, setForm] = useState({
    title: "Pubg Khelba",
    description:  "Test",
    banner: "https://wallpapers.com/images/featured-full/pubg-hd-a8lzrpdzi7ffija2.jpg",
    rules: "Good",
    prizePool: 500,
    winnerPrices: [{ position: 1, amount: 50 }], // example initial winner price
    perKill: 2,
    entryFee: 40,
    maxPlayers: 48,
    type: "SOLO",
    map: "ERANGEL",
    platform: "MOBILE",
    version: "TPP",
    matchType: "PAID",
    status: "ONGOING",
    ongoingAt: "",
    startAt: "",
    gameId: "",
  });

  const [game, setGame] = useState([
    {
      id: "",
      name: "",
      image: "",
      description: "",
    },
  ]);

  const fetchGames = async () => {
    const response = await fetch("/api/games", {
      method: "GET",
      headers: {
        "x-api-key": "qwer",
      },
    });
    const data = await response.json();
    console.log(data);
    setGame(data.data);
  };

  useEffect(() => {
    fetchGames();
  }, []);

  console.log(game);

  const [error, setError] = useState("");

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    // Convert numeric fields to numbers
    const isNumericField = [
      "prizePool",
      "perKill",
      "entryFee",
      "maxPlayers",
    ].includes(name);
    setForm({
      ...form,
      [name]: isNumericField ? parseInt(value) : value,
    });
    console.log(form);
  };

  const handleWinnerPriceChange = (index: number, value: string) => {
    const newWinnerPrices = [...form.winnerPrices];
    newWinnerPrices[index].amount = parseInt(value);
    setForm({ ...form, winnerPrices: newWinnerPrices });
  };

  const handleAddWinnerPrice = () => {
    setForm({
      ...form,
      winnerPrices: [
        ...form.winnerPrices,
        { position: form.winnerPrices.length + 1, amount: 0 },
      ],
    });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/tournaments/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "qwer", // Replace with your actual API key
          "x-creator-id": "66b0eb8dbef51b208b3ac85e", // Replace with the actual creator ID
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (data.success) {
        alert("Tournament created successfully");
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error("Error creating tournament:", err);
      setError("An error occurred while creating the tournament.");
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Create a New Tournament</h1>
      {error && <p className="text-red-500">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block font-medium">
            Title
          </label>
          <input
            type="text"
            name="title"
            id="title"
            value={form.title}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block font-medium">
            Description
          </label>
          <textarea
            name="description"
            id="description"
            value={form.description}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Banner URL */}
        <div>
          <label htmlFor="banner" className="block font-medium">
            Banner URL
          </label>
          <input
            type="text"
            name="banner"
            id="banner"
            value={form.banner}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        {/* Rules */}
        <div>
          <label htmlFor="rules" className="block font-medium">
            Rules
          </label>
          <textarea
            name="rules"
            id="rules"
            value={form.rules}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Prize Pool */}
        <div>
          <label htmlFor="prizePool" className="block font-medium">
            Prize Pool
          </label>
          <input
            type="number"
            name="prizePool"
            id="prizePool"
            value={form.prizePool}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Winner Prices */}
        <div>
          <label className="block font-medium">Winner Prices</label>
          {form.winnerPrices.map((winnerPrice, index) => (
            <div key={index} className="flex items-center mb-2">
              <input
                type="number"
                placeholder={`Position ${winnerPrice.position}`}
                value={winnerPrice.amount}
                onChange={(e) => handleWinnerPriceChange(index, e.target.value)}
                className="border p-2 w-full"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddWinnerPrice}
            className="text-blue-500"
          >
            Add Winner Price
          </button>
        </div>

        {/* Per Kill Reward */}
        <div>
          <label htmlFor="perKill" className="block font-medium">
            Per Kill Reward
          </label>
          <input
            type="number"
            name="perKill"
            id="perKill"
            value={form.perKill}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Entry Fee */}
        <div>
          <label htmlFor="entryFee" className="block font-medium">
            Entry Fee
          </label>
          <input
            type="number"
            name="entryFee"
            id="entryFee"
            value={form.entryFee}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Max Players */}
        <div>
          <label htmlFor="maxPlayers" className="block font-medium">
            Max Players
          </label>
          <input
            type="number"
            name="maxPlayers"
            id="maxPlayers"
            value={form.maxPlayers}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Tournament Type */}
        <div>
          <label htmlFor="type" className="block font-medium">
            Type
          </label>
          <select
            name="type"
            id="type"
            value={form.type}
            onChange={handleChange}
            className="border p-2 w-full"
          >
            <option value="SOLO">SOLO</option>
            <option value="DUO">DUO</option>
            <option value="SQUAD">SQUAD</option>
          </select>
        </div>

        {/* Map */}
        <div>
          <label htmlFor="map" className="block font-medium">
            Map
          </label>
          <input
            type="text"
            name="map"
            id="map"
            value={form.map}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        {/* Platform */}
        <div>
          <label htmlFor="platform" className="block font-medium">
            Platform
          </label>
          <select
            name="platform"
            id="platform"
            value={form.platform}
            onChange={handleChange}
            className="border p-2 w-full"
          >
            <option value="PC">PC</option>
            <option value="MOBILE">MOBILE</option>
          </select>
        </div>

        {/* Version */}
        <div>
          <label htmlFor="version" className="block font-medium">
            Version
          </label>
          <select
            name="version"
            id="version"
            value={form.version}
            onChange={handleChange}
            className="border p-2 w-full"
          >
            <option value="TPP">TPP</option>
            <option value="FPP">FPP</option>
          </select>
        </div>

        {/* Match Type */}
        <div>
          <label htmlFor="matchType" className="block font-medium">
            Match Type
          </label>
          <select
            name="matchType"
            id="matchType"
            value={form.matchType}
            onChange={handleChange}
            className="border p-2 w-full"
          >
            <option value="FREE">FREE</option>
            <option value="PAID">PAID</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="block font-medium">
            Status
          </label>
          <select
            name="status"
            id="status"
            value={form.status}
            onChange={handleChange}
            className="border p-2 w-full"
          >
            <option value="PENDING">UPCOMING</option>
            <option value="ONGOING">ONGOING</option>
            <option value="COMPLETED">LIVE</option>
            <option value="COMPLETED">ENDED</option>
          </select>
        </div>

        {/* Ongoing At */}
        <div>
          <label htmlFor="ongoingAt" className="block font-medium">
            Ongoing At
          </label>
          <input
            type="datetime-local"
            name="ongoingAt"
            id="ongoingAt"
            value={form.ongoingAt}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Start At */}
        <div>
          <label htmlFor="startAt" className="block font-medium">
            Start At
          </label>
          <input
            type="datetime-local"
            name="startAt"
            id="startAt"
            value={form.startAt}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          />
        </div>

        {/* Game ID */}
        <div>
          <label htmlFor="gameId" className="block font-medium">
            Game
          </label>
          <select
            name="gameId"
            id="gameId"
            value={form.gameId}
            onChange={handleChange}
            className="border p-2 w-full"
            required
          >
            {game.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="bg-blue-500 text-white py-2 px-4 rounded"
        >
          Create Tournament
        </button>
      </form>
    </div>
  );
};

export default CreateTournament;
