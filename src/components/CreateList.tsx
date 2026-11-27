import React, { useState } from 'react';
import { ref, setWithPriority } from 'firebase/database';
import { generateCode } from '../services/projectService';

import type { Database } from "firebase/database";
import type { User } from "firebase/auth";

interface CreateListProps {
  db: Database;
  user: User;
  onCreated: (code: string) => void;
}

const CreateList = ({ db, user, onCreated }: CreateListProps) => {
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      const code = generateCode(4);
      await setWithPriority(ref(db, `lists/${code}`), {
        title: title.trim(),
        code,
        uid: user.uid
      }, user.uid);
      onCreated(code);
    } catch (error) {
      setError('Could not create the list. Please try again.');
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto mt-8 space-y-4">
      <input
        aria-label="List title"
        placeholder="List title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#6b46e5]"
        autoFocus
        required
        disabled={saving}
      />
      <button type="submit" disabled={saving || !title.trim()} className="w-full bg-[#6b46e5] text-white px-4 py-2 rounded hover:bg-[#5a3bc4] disabled:opacity-50">
        {saving ? 'Creating...' : 'Create List'}
      </button>
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </form>
  );
};

export default CreateList;
