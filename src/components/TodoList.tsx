import { onValue, push, ref, remove, update } from "firebase/database";
import React, { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

import type { Database } from "firebase/database";
import type { User } from "firebase/auth";
import type { ListData, Todo } from "../types";

interface TodoListProps {
  db: Database;
  code: string;
  user: User;
  userName: string | null;
}

const TodoList = ({ db, code, user, userName }: TodoListProps) => {
  const [todos, setTodos] = useState<(Todo & { id: string })[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [listDetails, setListDetails] = useState<ListData | null>(null);
  const [shareError, setShareError] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const isOwner = listDetails?.code === code && listDetails.uid === user?.uid;
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  useEffect(() => {
    setListDetails(null);
    setShareError('');
    setShareMessage('');
    if (code) {
      const listRef = ref(db, `lists/${code}`);
      return onValue(listRef, (snapshot) => {
        const list = snapshot.val() as ListData | null;
        setListDetails(list ? { ...list, code } : null);
        const tasks = Object.entries(list?.tasks || {}).map(([key, value]) => ({ id: key, ...value }));
        console.log(tasks);
        setTodos(tasks);
      });
    }
  }, [db, code]);

  const shareList = async () => {
    setShareError('');
    setShareMessage('');
    if (!navigator.share) {
      try {
        await navigator.clipboard.writeText(code);
        setShareMessage('List code copied to the clipboard.');
      } catch (error) {
        setShareError('Could not copy the list code. Please copy the code above manually.');
      }
      return;
    }
    try {
      await navigator.share({
        title: listDetails?.title || 'Shhlist',
        text: `Join my Shhlist! My unique list code is: ${code}`
      });
    } catch (error) {
      if (!(error instanceof Error) || error.name !== 'AbortError') {
        setShareError('Could not share the list. Please try again.');
      }
    }
  };

  const addTodo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newTodo.trim() !== '') {
      const tasksRef = ref(db, `lists/${code}/tasks`);
      await push(tasksRef, {
        title: newTodo,
        finished: false,
        uid: uuidv4(),
        created_at: Date.now(),
        created_by: userName || 'Anonymous',
        created_by_uid: user.uid
      });
      setNewTodo('');
    }
  };

  const toggleTodo = async (id: string, finished: boolean) => {
    const todoRef = ref(db, `lists/${code}/tasks/${id}`);
    await update(todoRef, {
      finished: !finished,
      toggled_by: userName || 'Anonymous',
      toggled_by_uid: user.uid,
      toggled_at: Date.now()
    });
  };

  const deleteTodo = async (id: string) => {
    if (!todos.some((todo) => todo.id === id && todo.created_by_uid === user.uid)) return;
    if (!window.confirm('Delete this item? This cannot be undone.')) return;

    const todoRef = ref(db, `lists/${code}/tasks/${id}`);
    await remove(todoRef);
  };

  return (
    <div className="max-w-md mx-auto mt-8">
      <ul className="mb-4">
        {todos.map((todo) => (
          <li key={todo.id} className="flex mb-4 border border-gray-200 rounded overflow-hidden">
            <div className="flex items-center justify-center bg-gray-100 px-3">
              <input
                type="checkbox"
                checked={todo.finished}
                onChange={() => toggleTodo(todo.id, todo.finished)}
                className="w-6 h-6 text-blue-600 rounded focus:ring-blue-500"
              />
            </div>
            <div className="flex-grow p-2">
              <div className="flex items-center justify-between">
                <span className={todo.finished ? 'line-through' : ''}>{todo.title}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Created by {todo.created_by} {todo.created_at && `on ${new Date(todo.created_at).toLocaleString()}`}
              </div>
              {todo.toggled_at !== undefined && todo.toggled_at >= oneYearAgo.getTime() && (!isOwner || todo.toggled_by_uid === user.uid || todo.toggled_by === user.uid) && (
                <div className="text-xs text-gray-500 mt-1">
                  {todo.finished ? 'Checked off' : 'Reopened'} by {todo.toggled_by} on {new Date(todo.toggled_at).toLocaleString()}
                </div>
              )}
            </div>
            {todo.created_by_uid === user.uid && <button
              onClick={() => deleteTodo(todo.id)}
              className="flex items-center justify-center px-4 bg-red-100 text-red-500 hover:bg-red-200 hover:text-red-600 focus:outline-none transition-colors duration-200"
              aria-label="Delete todo"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>}
          </li>
        ))}
      </ul>
      <form
        onSubmit={addTodo}
        onKeyDown={(event) => {
          if (event.metaKey && event.key === 'Enter' && !event.repeat && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.requestSubmit();
          }
        }}
        className="flex"
      >
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Add a new item e.g. 'New shoes'"
          className="flex-grow p-2 border border-gray-300 rounded-l focus:outline-none focus:ring-2 focus:ring-[#6b46e5]"
        />
        <button
          type="submit"
          className="bg-[#6b46e5] text-white px-4 py-2 rounded-r hover:bg-[#5a3bc4] focus:outline-none focus:ring-2 focus:ring-[#6b46e5] focus:ring-offset-2"
        >
          Add
        </button>
      </form>
      {isOwner && (
        <div className="mt-6 text-center">
          <p>Your unique list code is:</p>
          <p className="mt-1 font-bold">{code}</p>
          <button
            type="button"
            onClick={shareList}
            className="mt-4 bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-800 focus:ring-offset-2"
          >
            Share
          </button>
          {shareMessage && <p role="status" className="mt-2 text-gray-700">{shareMessage}</p>}
          {shareError && <p role="alert" className="mt-2 text-red-600">{shareError}</p>}
        </div>
      )}
    </div>
  );
};

export default TodoList;
