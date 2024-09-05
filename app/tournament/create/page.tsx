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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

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

  const handleWinnerPriceChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newWinnerPrices = [...formState.winnerPrices];
    newWinnerPrices[index] = { ...newWinnerPrices[index], [name]: value };
    setFormState(prevState => ({ ...prevState, winnerPrices: newWinnerPrices }));
  };

  const addWinnerPrice = () => {
    setFormState(prevState => ({
      ...prevState,
      winnerPrices: [...prevState.winnerPrices, { position: '', amount: '' }],
    }));
  };

  const removeWinnerPrice = (index: number) => {
    setFormState(prevState => ({
      ...prevState,
      winnerPrices: prevState.winnerPrices.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const newErrors: any = {};
    if (!formState.title) newErrors.title = 'Title is required';
    if (!formState.description) newErrors.description = 'Description is required';
    if (!formState.banner || !/^https?:\/\//.test(formState.banner)) newErrors.banner = 'Banner must be a valid URL';
    if (!formState.rules) newErrors.rules = 'Rules are required';
    if (isNaN(Number(formState.prizePool)) || Number(formState.prizePool) <= 0) newErrors.prizePool = 'Prize pool must be a positive number';
    if (formState.winnerPrices.some(p => isNaN(Number(p.position)) || isNaN(Number(p.amount)))) newErrors.winnerPrices = 'Winner prices must be valid';
    if (isNaN(Number(formState.perKill)) || Number(formState.perKill) <= 0) newErrors.perKill = 'Per kill amount must be a positive number';
    if (isNaN(Number(formState.entryFee)) || Number(formState.entryFee) <= 0) newErrors.entryFee = 'Entry fee must be a positive number';
    if (isNaN(Number(formState.maxPlayers)) || Number(formState.maxPlayers) < 2) newErrors.maxPlayers = 'At least two players are required';
    if (!['SOLO', 'DUO', 'SQUAD'].includes(formState.type)) newErrors.type = 'Invalid tournament type';
    if (new Date(formState.ongoingAt).toString() === 'Invalid Date') newErrors.ongoingAt = 'Invalid date for ongoingAt';
    if (new Date(formState.startAt).toString() === 'Invalid Date') newErrors.startAt = 'Invalid date for startAt';
    if (!formState.gameId) newErrors.gameId = 'Game ID is required';

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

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
        {[
          { label: 'Title', name: 'title', type: 'text' },
          { label: 'Description', name: 'description', type: 'textarea' },
          { label: 'Banner URL', name: 'banner', type: 'url' },
          { label: 'Rules', name: 'rules', type: 'textarea' },
          { label: 'Prize Pool', name: 'prizePool', type: 'number' },
          { label: 'Per Kill', name: 'perKill', type: 'number' },
          { label: 'Entry Fee', name: 'entryFee', type: 'number' },
          { label: 'Max Players', name: 'maxPlayers', type: 'number' },
          { label: 'Map', name: 'map', type: 'text' },
          { label: 'Platform', name: 'platform', type: 'text' },
          { label: 'Version', name: 'version', type: 'text' },
          { label: 'Match Type', name: 'matchType', type: 'text' },
          { label: 'Status', name: 'status', type: 'text' },
          { label: 'Game ID', name: 'gameId', type: 'text' },
        ].map(({ label, name, type }) => (
          <div key={name}>
            <label>{label}</label>
            {type === 'textarea' ? (
              <textarea name={name} value={formState[name]} onChange={handleChange} />
            ) : (
              <input type={type} name={name} value={formState[name]} onChange={handleChange} />
            )}
            {errors[name] && <p>{errors[name]}</p>}
          </div>
        ))}
        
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
          <label>Type</label>
          <select name="type" value={formState.type} onChange={handleChange}>
            <option value="SOLO">SOLO</option>
            <option value="DUO">DUO</option>
            <option value="SQUAD">SQUAD</option>
          </select>
          {errors.type && <p>{errors.type}</p>}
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

        <button type="submit">Create Tournament</button>
        {errorMessage && <p>{errorMessage}</p>}
      </form>
    </div>
  );
}
