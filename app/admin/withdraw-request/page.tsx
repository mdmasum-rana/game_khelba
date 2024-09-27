"use client";
import { useEffect, useState } from "react";

const WithdrawRequest = () => {
  const [withdraws, setWithdraws] : any = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/withdraw/", {
      headers: {
        "x-api-key": "qwer",
        "content-type": "application/json",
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
        const withdraws = data.data;
        setWithdraws(withdraws);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });

    console.log(withdraws);
  }, [withdraws]);

  const actionSubmit = async (action: string, id: string) => {
    await fetch("/api/withdraw/accept?id=" + id, {
      headers: {
        "x-api-key": "qwer",
        "x-creator-id": "66b0eb8dbef51b208b3ac85e",
      },
      body: JSON.stringify({
        status: action,
      }),
      method: "PUT",
    })
      .then((res) => {
        if (!res.ok) {
          alert("Something went wrong");
        }
        res.json();
      })
      .then((data) => {
        alert("Sucesss");
      });
  };
  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      <h1 className="text-3xl font-bold underline self-center items-center text-center p-4">
        Deposit Request
      </h1>
      {loading && <div>Loading...</div>}
      {error && <div>{error}</div>}
      {withdraws && (
        <table className="min-w-full table-fixed divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                ID
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                Amount
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                Type
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {withdraws &&
              withdraws.map((item: any) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {item.id}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {item.amount}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {item.type}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {item.status}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 space-x-2 self-center">
                    <button
                      className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                      onClick={() => actionSubmit("COMPLETED", item.id)}
                    >
                      Approve
                    </button>
                    <button
                      className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                      onClick={() => actionSubmit("FAILED", item.id)}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default WithdrawRequest;
