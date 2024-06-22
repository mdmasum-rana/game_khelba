"use client";
import { formatDate } from "date-fns";
import { format } from "path";
import { useEffect, useState } from "react";

const Home = () => {
  const [data, setData] : any = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("api/tournaments/?limit=1", {
      headers: {
        "x-api-key": "qwer",
      },
      method: "GET",
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Network response was not ok");
        }
        return res.json();
      })
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!data || !data.success) {
    return <div>No tournaments found.</div>;
  }

  return (
    <div>
      <h1>Tournaments</h1>
      {data.tournaments && data.tournaments.length > 0 ? (
        data.tournaments.map(( tournament : any) => (
          <div key={tournament.id} className="tournament-card">
            <h2>{tournament.title}</h2>
            <p>{tournament.description}</p>
            <p>Prize Pool: {tournament.prizePool}</p>
            <p>Entry Fee: {tournament.entryFee}</p>
            <p>Start Time: {formatDate(new Date(tournament.startAt), "dd/MM/yyyy hh:mm a")}</p>
            {/* Add more fields as necessary */}
          </div>
        ))
      ) : (
        <p>No recent tournaments found.</p>
      )}
    </div>
  );
};

export default Home;
