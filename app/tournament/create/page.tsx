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
    startAt: new Date(),
    ongoingAt: new Date(),
    type: "DUO",
    creatorId:"66b0eb8dbef51b208b3ac85e",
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
    gameId: "667c5721f19d624ef7ce4ee1",
  });
  const submit = async (e: any) => {
    e.preventDefault();
    console.log(formData);
    // TODO
    // create tournament
    const res = await fetch("/api/tournaments/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "qwer",
        "x-creator-id": formData.creatorId,
      },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (data.success) alert("Tournament created successfully");
    else alert("Something went wrong");
  };

  const handleFormChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      <h1>Tournament Create</h1>
      <form className="space-y-6">
        <input
          type="text"
          placeholder="Title"
          name="title"
          id="title"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="text"
          placeholder="Description"
          name="description"
          id="description"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="url"
          name="banner"
          placeholder="Banner"
          id="banner"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="number"
          placeholder="Prize pool"
          name="prizePool"
          id="prizePool"
          onChange={(e) => setFormData({ ...formData, [e.target.name]: e.target.value })}
        />
        <input
          type="number"
          name="perKill"
          placeholder="Per kill"
          id="perKill"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="number"
          name="entryFee"
          placeholder="Entry fee"
          id="entryFee"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="number"
          name="maxPlayers"
          placeholder="Max players"
          id="maxPlayers"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="text"
          placeholder="Type"
          name="type"
          id="type"
          onChange={(e) => handleFormChange(e)}
        />

        <input
          type="text"
          name="map"
          id="map"
          placeholder="Map"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="text"
          name="platform"
          id="platform"
          placeholder="Platform"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="text"
          name="version"
          id="version"
          placeholder="Version"
          onChange={(e) => handleFormChange(e)}
        />
        <input
          type="text"
          name="matchType"
          placeholder="Match type"
          id="matchType"
          onChange={(e) => handleFormChange(e)}
        />

        <input
          type="datetime-local"
          placeholder="Start at"
          onChange={(e) =>
            setFormData({ ...formData, startAt: e.target.value })
          }
        />

        <input
          type="text"
          name="creatorId"
          placeholder="Creator id"
          id="creatorId"
          onChange={(e) => handleFormChange(e)}
        />

        <input
          type="text"
          name="gameId"
          placeholder="Game id"
          id="gameId"
          onChange={(e) => handleFormChange(e)}
        />

        <button onClick={(e) => submit(e)}>Create</button>
      </form>
    </div>
  );
};

export default TournamentCreate;
