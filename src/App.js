import React, { useState, useEffect } from "react";
import TodoList from "./components/TodoList";
import HamburgerMenu from "./components/HamburgerMenu";
import Auth from "./components/Auth";
import { db, auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { endAt, onValue, orderByChild, push, query, ref, remove, startAt, update } from "firebase/database";

const App = () => {
  const [user, setUser] = useState(null);
  const [lists, setLists] = useState([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const tasksRef = ref(db, "lists");
        const tasksQuery = query(tasksRef, orderByChild("uid"), startAt(currentUser.uid), endAt(currentUser.uid + "\uf8ff"));
        onValue(tasksQuery, (snapshot) => {
          console.log(snapshot.val());
          setLists(Object.keys(snapshot.val()));
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    signOut(auth).catch((error) => console.error("Error signing out:", error));
  };

  return (
    <div className="App bg-gray-100 min-h-screen">
      <header className="bg-[#6b46e5] shadow-md p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Todo App</h1>
          {user && <HamburgerMenu onLogout={handleLogout} />}
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {user ? lists.length > 0 ? <TodoList db={db} code={lists[0]} user={user} /> : <div>Empty state</div>  : <Auth setUser={setUser} />}
      </main>
    </div>
  );
};

export default App;
