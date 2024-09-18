'use client';
import { useEffect, useState } from "react";

 const WithdrawRequest = () => {
    const [withdraws, setWithdraws] = useState([null]);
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
    }, []);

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
        <div>
            <h1>Withdraw Request</h1>
            {loading && <p>Loading...</p>}
            {error && <p>{error}</p>}
            <table  className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr className="bg-white border-b">
                        <th className="px-6 py-3">id</th>
                        <th className="px-6 py-3">user</th>
                        <th className="px-6 py-3">amount</th>
                        <th className="px-6 py-3">status</th>
                        <th className="px-6 py-3">action</th>
                    </tr>
                </thead>
                <tbody>
                    {withdraws && withdraws.length > 0 && withdraws.map((withdraw: any) => (
                        <tr key={withdraw.id}>
                            <td className="px-6 py-4 font-medium">{withdraw.id}</td>
                            <td className="px-6 py-4">{withdraw.user}</td>
                            <td className="px-6 py-4">{withdraw.amount}</td>
                            <td className="px-6 py-4">{withdraw.status}</td>
                            <td className="px-6 py-4">
                                <button
                                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                                    onClick={() => actionSubmit("ACCEPT", withdraw.id)}
                                >
                                    Accept
                                </button>
                                <button
                                    className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                                    onClick={() => actionSubmit("REJECT", withdraw.id)}
                                >
                                    Reject
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default WithdrawRequest;