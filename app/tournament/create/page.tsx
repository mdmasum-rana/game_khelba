"use client";
import { useState } from "react";

import { usePathname } from "next/navigation";
import { format } from "date-fns";

const TournamentCreate = () => {
  const pathname = usePathname();

  const baseUrl = pathname?.split("/")[1];
  const [formData, setFormData]: any = useState({
    title: "Pubg tournament | squad",
    rules: "No use geraned",
    description: "Pubg Big tournament",
    banner: "banner.png",
    prizePool: 1200,
    perKill: 15,
    entryFee: 30,
    maxPlayers: 4,
    ongoingAt: new Date().toISOString,
    startAt : new Date().toISOString,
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
    gameId: "66773e463937aae4c99cbe1f",
  });
  const submit = () => {
    console.log(formData);
    // TODO
    // create tournament
    fetch("https://game-khelba.vercel.app/api/tournaments/create", {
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
        onChange={(e) =>
          setFormData({ ...formData,startAt :  e.target.value})
        }
      />
      <button onClick={submit}>Create</button>
    </div>
  );
};

export default TournamentCreate;
