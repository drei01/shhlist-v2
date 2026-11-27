import React, { useState, useEffect } from "react";
import TodoList from "./components/TodoList";
import HamburgerMenu from "./components/HamburgerMenu";
import Auth from "./components/Auth";
import CreateList from "./components/CreateList";
import { db, auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { endAt, onValue, orderByChild, query, ref, startAt } from "firebase/database";

const App = () => {
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState(null);
  const [lists, setLists] = useState(null);
  const [listData, setListData] = useState({});
  const [friendProjects, setFriendProjects] = useState(null);
  const [friendListData, setFriendListData] = useState({});
  const [selectedCode, setSelectedCode] = useState(null);
  const [page, setPage] = useState(window.location.hash);

  useEffect(() => {
    const handleNavigation = () => setPage(window.location.hash);
    window.addEventListener('hashchange', handleNavigation);
    return () => window.removeEventListener('hashchange', handleNavigation);
  }, []);

  const friendCodes = Object.keys(friendListData).filter((code) => friendListData[code]);
  const availableCodes = [...(lists || []), ...friendCodes];
  const activeCode = availableCodes.includes(selectedCode) ? selectedCode : availableCodes[0];
  const listTitle = (listData[activeCode] || friendListData[activeCode])?.title || '';
  const friendsLoading = friendProjects === null || friendProjects.some((code) => !Object.prototype.hasOwnProperty.call(friendListData, code));

  useEffect(() => {
    setFriendListData({});
    const unsubscribers = (friendProjects || []).map((code) => onValue(ref(db, `lists/${code}`), (snapshot) => {
      setFriendListData((current) => ({ ...current, [code]: snapshot.val() }));
    }, () => {
      setFriendListData((current) => ({ ...current, [code]: null }));
    }));
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [friendProjects]);

  useEffect(() => {
    let unsubscribeLists;
    let unsubscribeUser;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (unsubscribeLists) unsubscribeLists();
      if (unsubscribeUser) unsubscribeUser();
      setFriendProjects(null);
      setFriendListData({});
      setUserName(null);
      setLists(null);
      setListData({});
      setSelectedCode(null);
      setUser(currentUser);
      if (currentUser) {
        const userRef = ref(db, `users/${currentUser.uid}`);
        unsubscribeUser = onValue(userRef, (snapshot) => {
          const userData = snapshot.val();
          setUserName(userData?.name || null);
          const codes = [...new Set(Object.values(userData?.friendProjects || {})
            .map((project) => project?.code)
            .filter((code) => typeof code === "string" && code &&
              !['.', '#', '$', '[', ']', '/'].some((character) => code.includes(character))))];
          setFriendProjects(codes);
        });
        const tasksRef = ref(db, "lists");
        const tasksQuery = query(tasksRef, orderByChild("uid"), startAt(currentUser.uid), endAt(currentUser.uid + "\uf8ff"));
        unsubscribeLists = onValue(tasksQuery, (snapshot) => {
          console.log(snapshot.val());
          const listData = snapshot.val() || {};
          const listCodes = Object.keys(listData);
          setLists(listCodes);
          setListData(listData);
        });
      }
    });
    return () => {
      unsubscribe();
      if (unsubscribeUser) unsubscribeUser();
      if (unsubscribeLists) unsubscribeLists();
    };
  }, []);

  const handleLogout = () => {
    signOut(auth).catch((error) => console.error("Error signing out:", error));
  };

  return (
    <HamburgerMenu
      lists={(lists || []).map((code) => ({ ...listData[code], code }))}
      friendLists={friendCodes.map((code) => ({ ...friendListData[code], code }))}
      listsLoading={lists === null}
      friendsLoading={friendsLoading}
      activeCode={page === '#/create-list' ? null : activeCode}
      onSelectList={(code) => { setSelectedCode(code); window.location.hash = '/'; }}
      onLogout={handleLogout} onCreateList={() => { window.location.hash = "/create-list"; }}>
      {(menuButton) => <div className="App bg-gray-100 min-h-screen">
      <header className="sticky top-0 z-20 bg-[#6b46e5] shadow-md px-6 py-3">
        <div className="flex items-center gap-4">
          {user && menuButton}
          <h1 className="text-2xl font-bold text-white">{user && page === '#/create-list' ? 'Create List' : user && listTitle ? listTitle : 'Shhlist'}</h1>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {user && page === '#/create-list' ? <CreateList db={db} user={user} onCreated={(code) => {
          setSelectedCode(code);
          window.location.hash = '/';
        }} /> : <Content
          user={user}
          lists={lists === null || friendsLoading ? null : availableCodes}
          activeCode={activeCode}
          setUser={setUser}
          userName={userName}
        />}
      </main>
    </div>}
    </HamburgerMenu>
  );
};

function Content({ user, lists, setUser, activeCode, userName }) {
  if (!user) {
    return <Auth setUser={setUser} />
  }

  if (lists === null) {
    return <div role="status" className="flex justify-center py-8">
      <svg className="h-8 w-8 animate-spin text-[#6b46e5]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      <span className="sr-only">Loading lists...</span>
    </div>
  }

  if (lists.length > 0) {
    return <TodoList db={db} code={activeCode} user={user} userName={userName} />
  }

  return <div className="text-center py-8">
    <p className="text-gray-700 mb-4">You don't have any lists yet.</p>
  </div>
}

export default App;
