import { endAt, onValue, orderByChild, push, query, ref, remove, startAt, update } from "firebase/database";
import React, { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const TodoList = ({ db, code, user }) => {
  const [todos, setTodos] = useState([]);
  const [listName, setListName] = useState('');
  const [newTodo, setNewTodo] = useState('');

  useEffect(() => {
    if (code) {
      const tasksRef = ref(db, `lists/${code}`);
      onValue(tasksRef, (snapshot) => {
        const list = snapshot.val();
        setListName(list?.title || '');
        const tasks = Object.entries(list?.tasks || {}).map(([key, value]) => ({id: key, ...value}));
        console.log(tasks);
        setTodos(tasks);
      });
    }
  }, [db, code]);

  const addTodo = async (e) => {
    e.preventDefault();
    if (newTodo.trim() !== '') {
      const tasksRef = ref(db, "lists");
      await push(tasksRef, { 
        title: newTodo, 
        finished: false,
        uid: uuidv4(),
        created_at: Date.now(),
        created_by: user.displayName || 'Anonymous',
        created_by_uid: user.uid
      });
      setNewTodo('');
    }
  };

  const toggleTodo = async (id, finished) => {
    const todoRef = ref(db, `lists/${code}/tasks/${id}`);
    await update(todoRef, { 
      finished: !finished,
      toggled_by: user.displayName || 'Anonymous',
      toggled_by_uid: user.uid,
      toggled_at: Date.now()
    });
  };

  const deleteTodo = async (id) => {
    const todoRef = ref(db,`lists/${code}`, id);
    await remove(todoRef);
  };

  return (
    <div className="max-w-md mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">{listName}</h2>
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
                Created by {todo.created_by} on {new Date(todo.created_at).toLocaleString()}
              </div>
              {todo.toggled_at && (
                <div className="text-xs text-gray-500 mt-1">
                  {todo.finished ? 'Completed' : 'Reopened'} by {todo.toggled_by} on {new Date(todo.toggled_at).toLocaleString()}
                </div>
              )}
            </div>
            <button 
              onClick={() => deleteTodo(todo.id)} 
              className="flex items-center justify-center px-4 bg-red-100 text-red-500 hover:bg-red-200 hover:text-red-600 focus:outline-none transition-colors duration-200"
              aria-label="Delete todo"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={addTodo} className="flex">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="Add a new todo"
          className="flex-grow p-2 border border-gray-300 rounded-l focus:outline-none focus:ring-2 focus:ring-[#6b46e5]"
        />
        <button 
          type="submit" 
          className="bg-[#6b46e5] text-white px-4 py-2 rounded-r hover:bg-[#5a3bc4] focus:outline-none focus:ring-2 focus:ring-[#6b46e5] focus:ring-offset-2"
        >
          Add
        </button>
      </form>
    </div>
  );
};

function DateDisplay({ date }) {
  if (!date) return null;
  return <>on {new Date(date).toLocaleString()}</>;
}

export default TodoList;
