"use client";
import { useState } from 'react';

// Define the initial form state
const initialFormState = {
  title: '',
  description: '',
  banner: '',
  rules: '',
  prizePool: '',
  winnerPrices: [{ position: '', amount: '' }],
  perKill: '',
  entryFee: '',
  maxPlayers: '',
  type: 'SOLO',
  map: '',
  platform: '',
  version: '',
  matchType: '',
  status: '',
  ongoingAt: '',
  startAt: '',
  gameId: '',
};

export default function CreateTournament() {
  const [formState, setFormState] = useState(initialFormState);
  const [errors, setErrors] = useState<any>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Handle change in input fields
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
  const { name, value, type, checked } = e.target;

  // Handle different input types correctly
  if (type === 'checkbox') {
    setFormState(prevState => ({
      ...prevState,
      [name]: checked,
    }));
  } else {
    setFormState(prevState => ({
      ...prevState,
      [name]: value,
    }));
  }
};


  // Handle adding/removing winner price fields
  const handleWinnerPriceChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newWinnerPrices = [...formState.winnerPrices];
    newWinnerPrices[index][name] = value;
    setFormState(prevState => ({ ...prevState, winnerPrices: newWinnerPrices }));
  };

  const addWinnerPrice = () => {
    setFormState(prevState => ({
      ...prevState,
      winnerPrices: [...prevState.winnerPrices, { position: '', amount: '' }],
    }));
  };

  const removeWinnerPrice = (index: number) => {
    const newWinnerPrices = [...formState.winnerPrices];
    newWinnerPrices.splice(index, 1);
    setFormState(prevState => ({ ...prevState, winnerPrices: newWinnerPrices }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form data
    const newErrors: any = {};
    if (!formState.title) newErrors.title = 'Title is required';
    if (!formState.description) newErrors.description = 'Description is required';
    if (!formState.banner || !/^https?:\/\//.test(formState.banner)) newErrors.banner = 'Banner must be a valid URL';
    if (!formState.rules) newErrors.rules = 'Rules are required';
    if (isNaN(Number(formState.prizePool)) || Number(formState.prizePool) <= 0) newErrors.prizePool = 'Prize pool must be a positive number';
    if (formState.winnerPrices.length === 0 || formState.winnerPrices.some(p => isNaN(Number(p.position)) || isNaN(Number(p.amount)))) newErrors.winnerPrices = 'Winner prices must be valid';
    if (isNaN(Number(formState.perKill)) || Number(formState.perKill) <= 0) newErrors.perKill = 'Per kill amount must be a positive number';
    if (isNaN(Number(formState.entryFee)) || Number(formState.entryFee) <= 0) newErrors.entryFee = 'Entry fee must be a positive number';
    if (isNaN(Number(formState.maxPlayers)) || Number(formState.maxPlayers) < 2) newErrors.maxPlayers = 'At least two players are required';
    if (!['SOLO', 'DUO', 'SQUAD'].includes(formState.type)) newErrors.type = 'Invalid tournament type';
    if (new Date(formState.ongoingAt).toString() === 'Invalid Date') newErrors.ongoingAt = 'Invalid date for ongoingAt';
    if (new Date(formState.startAt).toString() === 'Invalid Date') newErrors.startAt = 'Invalid date for startAt';
    if (!formState.gameId) newErrors.gameId = 'Game ID is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Submit form data
    try {
      const response = await fetch('/api/tournament', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'your-api-key', // Replace with actual API key
          'x-creator-id': 'creator-id-placeholder', // Replace with actual creator ID
        },
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || 'An error occurred');
      }

      alert('Tournament created successfully!');
    } catch (error) {
      setErrorMessage(error.message || 'An error occurred while creating the tournament.');
    }
  };

  return (
    <div>
      <h1>Create Tournament</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title</label>
          <input type="text" name="title" value={formState.title} onChange={handleChange} />
          {errors.title && <p>{errors.title}</p>}
        </div>

        <div>
          <label>Description</label>
          <textarea name="description" value={formState.description} onChange={handleChange} />
          {errors.description && <p>{errors.description}</p>}
        </div>

        <div>
          <label>Banner URL</label>
          <input type="url" name="banner" value={formState.banner} onChange={handleChange} />
          {errors.banner && <p>{errors.banner}</p>}
        </div>

        <div>
          <label>Rules</label>
          <textarea name="rules" value={formState.rules} onChange={handleChange} />
          {errors.rules && <p>{errors.rules}</p>}
        </div>

        <div>
          <label>Prize Pool</label>
          <input type="number" name="prizePool" value={formState.prizePool} onChange={handleChange} />
          {errors.prizePool && <p>{errors.prizePool}</p>}
        </div>

        <div>
          <label>Winner Prices</label>
          {formState.winnerPrices.map((winnerPrice, index) => (
            <div key={index}>
              <input
                type="number"
                name="position"
                value={winnerPrice.position}
                onChange={e => handleWinnerPriceChange(index, e)}
                placeholder={`Position ${index + 1}`}
              />
              <input
                type="number"
                name="amount"
                value={winnerPrice.amount}
                onChange={e => handleWinnerPriceChange(index, e)}
                placeholder={`Amount ${index + 1}`}
              />
              <button type="button" onClick={() => removeWinnerPrice(index)}>Remove</button>
            </div>
          ))}
          <button type="button" onClick={addWinnerPrice}>Add Winner Price</button>
          {errors.winnerPrices && <p>{errors.winnerPrices}</p>}
        </div>

        <div>
          <label>Per Kill</label>
          <input type="number" name="perKill" value={formState.perKill} onChange={handleChange} />
          {errors.perKill && <p>{errors.perKill}</p>}
        </div>

        <div>
          <label>Entry Fee</label>
          <input type="number" name="entryFee" value={formState.entryFee} onChange={handleChange} />
          {errors.entryFee && <p>{errors.entryFee}</p>}
        </div>

        <div>
          <label>Max Players</label>
          <input type="number" name="maxPlayers" value={formState.maxPlayers} onChange={handleChange} />
          {errors.maxPlayers && <p>{errors.maxPlayers}</p>}
        </div>

        <div>
          <label>Type</label>
          <select name="type" value={formState.type} onChange={handleChange}>
            <option value="SOLO">SOLO</option>
            <option value="DUO">DUO</option>
            <option value="SQUAD">SQUAD</option>
          </select>
          {errors.type && <p>{errors.type}</p>}
        </div>

        <div>
          <label>Map</label>
          <input type="text" name="map" value={formState.map} onChange={handleChange} />
        </div>

        <div>
          <label>Platform</label>
          <input type="text" name="platform" value={formState.platform} onChange={handleChange} />
        </div>

        <div>
          <label>Version</label>
          <input type="text" name="version" value={formState.version} onChange={handleChange} />
        </div>

        <div>
          <label>Match Type</label>
          <input type="text" name="matchType" value={formState.matchType} onChange={handleChange} />
        </div>

        <div>
          <label>Status</label>
          <input type="text" name="status" value={formState.status} onChange={handleChange} />
        </div>

        <div>
          <label>Ongoing At</label>
          <input type="datetime-local" name="ongoingAt" value={formState.ongoingAt} onChange={handleChange} />
          {errors.ongoingAt && <p>{errors.ongoingAt}</p>}
        </div>

        <div>
          <label>Start At</label>
          <input type="datetime-local" name="startAt" value={formState.startAt} onChange={handleChange} />
          {errors.startAt && <p>{errors.startAt}</p>}
        </div>

        <div>
          <label>Game ID</label>
          <input type="text" name="gameId" value={formState.gameId} onChange={handleChange} />
          {errors.gameId && <p>{errors.gameId}</p>}
        </div>

        <button type="submit">Create Tournament</button>

        {errorMessage && <p>{errorMessage}</p>}
      </form>
    </div>
  );
}
