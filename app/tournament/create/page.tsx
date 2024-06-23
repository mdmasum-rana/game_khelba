"use client";
import { useState } from "react";

const TournamentCreate = () => {
  const [formData, setFormData]: any = useState({
    title: "Pubg tournament | squad",
    rules: "No use geraned",
    description: "Pubg Big tournament",
    banner: "banner.png",
    prizePool: 1200,
    perKill: 15,
    entryFee: 30,
    maxPlayers: 4,
    ongoingAt: "2024-04-28T11:42:02.386+00:00",
    type: "DUO",
    winnerPrices: [
      {
        position: 1,
        amount: 100,
      },
      {
        position: 2,
        amount: 80,
      },
      {
        position: 2,
        amount: 60,
      },
    ],
    gameId: "66773e223937aae4c99cbe1e",
  });
  const submit = () => {
    console.log(formData);
    // TODO
    // create tournament
    fetch("http://localhost:3000/api/tournaments/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "qwer",
        "x-creator-id": "66773d8b3937aae4c99cbe1c",
      },
      body: JSON.stringify(formData),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
      });
  };
  return (
    <div>
      <h1>Tournament Create</h1>
      <input
        type="datetime-local"
        value={formData.startAt}
        onChange={(e) => setFormData({ ...formData, startAt: e.target.value })}
      />
      <button onClick={submit}>Create</button>
    </div>
  );
};

export default TournamentCreate;
