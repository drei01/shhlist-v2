import React, { useEffect, useRef, useState } from 'react';
import useAppInstall from '../hooks/useAppInstall';

interface HamburgerMenuProps {
  onLogout: () => void;
  onCreateList: () => void;
  onEnterListCode: () => void;
  onSelectList: (code: string) => void;
  lists: { code: string; title?: string }[];
  friendLists: { code: string; title?: string }[];
  listsLoading?: boolean;
  friendsLoading?: boolean;
  activeCode?: string | null;
  children: (button: React.ReactNode) => React.ReactNode;
}

const HamburgerMenu = ({ onLogout, onCreateList, onEnterListCode, onSelectList, lists, friendLists, listsLoading, friendsLoading, activeCode, children }: HamburgerMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { canInstall, installApp } = useAppInstall();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => {
    setIsOpen(false);
    if (triggerRef.current) triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const menuButton = (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => setIsOpen(true)}
      className="drawer-button flex shrink-0 items-center text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
      aria-label="Open menu"
      aria-expanded={isOpen}
      aria-controls="navigation-sidebar"
    >
      <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M4 5h16a1 1 0 0 1 0 2H4a1 1 0 1 1 0-2zm0 6h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2zm0 6h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z"
        />
      </svg>
    </button>
  );

  return (
    <div className="drawer">
      <input
        id="navigation-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={isOpen}
        onChange={(event) => setIsOpen(event.target.checked)}
        tabIndex={-1}
        aria-hidden="true"
      />
      <div className="drawer-content">{children(menuButton)}</div>
      <div className="drawer-side z-30" {...(isOpen ? {} : { inert: '' })}>
        <label htmlFor="navigation-drawer" aria-label="Close menu" className="drawer-overlay" onClick={closeMenu} />
        <nav id="navigation-sidebar" aria-label="Main navigation" className="min-h-full w-80 max-w-[85vw] bg-white p-4 text-gray-700 shadow-xl">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-xl font-bold text-[#6b46e5]">Shhlist</span>
            <button ref={closeRef} type="button" onClick={closeMenu} aria-label="Close menu" className="rounded p-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-[#6b46e5]">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="m6 6 12 12M6 18 18 6" />
              </svg>
            </button>
          </div>
          <ul className="space-y-1" aria-label="My lists">
            {listsLoading ? <li className="px-4 py-3 text-sm text-gray-500">Loading lists...</li> : lists.length === 0 ? <li className="px-4 py-3 text-sm text-gray-500">No lists yet.</li> : lists.map((list) => (
              <li key={list.code}>
                <button type="button" aria-current={activeCode === list.code ? 'page' : undefined} onClick={() => { closeMenu(); onSelectList(list.code); }} className={`w-full break-words rounded-lg px-4 py-3 text-left focus-visible:ring-2 focus-visible:ring-[#6b46e5] ${activeCode === list.code ? 'bg-purple-100 text-[#6b46e5] font-semibold' : 'hover:bg-gray-100'}`}>
                  {list.title || list.code}
                </button>
              </li>
            ))}
          </ul>
          <h2 className="-mx-4 my-4 bg-gray-200 px-8 py-3 text-sm font-semibold text-gray-600">Friends Lists</h2>
          <ul className="space-y-1" aria-label="Friends Lists">
            {friendsLoading && <li className="px-4 py-3 text-sm text-gray-500">Loading friends lists...</li>}
            {!friendsLoading && friendLists.length === 0 && <li className="px-4 py-3 text-sm text-gray-500">No friends lists yet.</li>}
            {friendLists.map((list) => (
              <li key={list.code}>
                <button type="button" aria-current={activeCode === list.code ? 'page' : undefined} onClick={() => { closeMenu(); onSelectList(list.code); }} className={`w-full break-words rounded-lg px-4 py-3 text-left focus-visible:ring-2 focus-visible:ring-[#6b46e5] ${activeCode === list.code ? 'bg-purple-100 text-[#6b46e5] font-semibold' : 'hover:bg-gray-100'}`}>
                  {list.title || list.code}
                </button>
              </li>
            ))}
          </ul>
          <ul className="mt-6 space-y-2 border-t border-gray-200 pt-4">
            <li><button type="button" onClick={() => { closeMenu(); onEnterListCode(); }} className="w-full rounded-lg px-4 py-3 text-left hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-[#6b46e5]">Enter list code</button></li>
            <li><button type="button" onClick={() => { closeMenu(); onCreateList(); }} className="w-full rounded-lg px-4 py-3 text-left hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-[#6b46e5]">Create List</button></li>
            {canInstall && <li><button type="button" onClick={() => { installApp(); closeMenu(); }} className="w-full rounded-lg px-4 py-3 text-left hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-[#6b46e5]">Install App</button></li>}
            <li><button type="button" onClick={() => { closeMenu(); onLogout(); }} className="w-full rounded-lg px-4 py-3 text-left hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-[#6b46e5]">Logout</button></li>
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default HamburgerMenu;
