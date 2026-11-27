import React, { useState } from 'react';

const HamburgerMenu = ({ onLogout, onCreateList }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative shrink-0">
      <button
        onClick={toggleMenu}
        className="flex items-center text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
        aria-label="Toggle menu"
        aria-expanded={isOpen}
      >
        <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
          <path
            fillRule="evenodd"
            d="M4 5h16a1 1 0 0 1 0 2H4a1 1 0 1 1 0-2zm0 6h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2zm0 6h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-48 bg-white rounded-md overflow-hidden shadow-xl z-10">
          <button onClick={() => { setIsOpen(false); onCreateList(); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
            Create List
          </button>
          <button onClick={onLogout} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default HamburgerMenu;
