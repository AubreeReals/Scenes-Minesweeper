import React, { useState, useEffect } from "react";
import { useSettings } from "../../lib/stores/useSettings";

interface ClassicTitleBarProps {
  onClose?: () => void;
}

const ClassicTitleBar: React.FC<ClassicTitleBarProps> = ({ onClose }) => {
  const { artStyle } = useSettings();
  const isOneshotTheme = artStyle.includes("oneshot");

  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && !isMaximized) {
        setPosition({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, isMaximized]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isMaximized) return;
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const toggleMaximize = () => {
    setIsMaximized(!isMaximized);
    if (isMinimized) setIsMinimized(false);
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
    if (isMaximized) setIsMaximized(false);
  };

  // Inject styles for the window positioning
  useEffect(() => {
    const appContainer = document.querySelector('main');
    if (appContainer) {
      const children = Array.from(appContainer.children);
      const gameContent = children.find(child => !child.classList.contains('bg-gradient-to-r')); // Title bar has bg-gradient-to-r

      if (isMinimized) {
        if (gameContent instanceof HTMLElement) {
          gameContent.style.display = 'none';
        }
      } else {
        if (gameContent instanceof HTMLElement) {
          gameContent.style.display = 'block';
        }
      }

      if (isMaximized) {
        appContainer.style.position = 'fixed';
        appContainer.style.top = '0';
        appContainer.style.left = '0';
        appContainer.style.width = '100vw';
        appContainer.style.height = '100vh';
        appContainer.style.maxWidth = 'none';
        appContainer.style.zIndex = '9999';
        appContainer.style.transform = 'none';
        appContainer.style.margin = '0';
      } else {
        appContainer.style.position = 'relative';
        appContainer.style.width = 'auto';
        appContainer.style.maxWidth = 'md';
        appContainer.style.height = 'auto';
        appContainer.style.zIndex = '';
        appContainer.style.transform = `translate(${position.x}px, ${position.y}px)`;
      }
    }

    return () => {
      if (appContainer) {
        const children = Array.from(appContainer.children);
        children.forEach(child => {
          if (child instanceof HTMLElement) child.style.display = '';
        });
        appContainer.style.position = '';
        appContainer.style.top = '';
        appContainer.style.left = '';
        appContainer.style.width = '';
        appContainer.style.maxWidth = '';
        appContainer.style.height = '';
        appContainer.style.zIndex = '';
        appContainer.style.transform = '';
        appContainer.style.margin = '';
      }
    };
  }, [isMaximized, isMinimized, position]);

  const titleBarClasses = isOneshotTheme 
    ? "bg-gradient-to-r from-purple-900 to-purple-800 flex items-center justify-between py-1 px-2 text-white cursor-default select-none"
    : "classic-title-bar";

  return (
    <>
      <div className={titleBarClasses} onMouseDown={handleMouseDown}>
        <div className="flex items-center space-x-1">
          {isOneshotTheme ? (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 text-yellow-400" fill="currentColor">
              <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
              <path d="M10 20h4v2h-4v-2z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="currentColor">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="3" fill="red" />
              <path d="M12 3V21" stroke="currentColor" />
              <path d="M3 12H21" stroke="currentColor" />
              <path d="M5 5L19 19" stroke="currentColor" />
              <path d="M19 5L5 19" stroke="currentColor" />
            </svg>
          )}
          <span className="text-xs font-bold">{isOneshotTheme ? "ONESHOT" : "Minesweeper"}</span>
        </div>
        <div className="flex items-center space-x-1">
          <button 
            className={`text-sm w-6 h-5 flex items-center justify-center rounded-sm active:bg-blue-900 ${isMinimized ? 'bg-blue-400 hover:bg-blue-300' : 'hover:bg-blue-800'}`}
            onClick={(e) => { e.stopPropagation(); toggleMinimize(); }}
            title={isMinimized ? "Restore" : "Minimize"}
          >
            {isMinimized ? "❐" : "_"}
          </button>
          <button 
            className="text-sm w-6 h-5 flex items-center justify-center hover:bg-blue-800 rounded-sm active:bg-blue-900"
            onClick={(e) => { e.stopPropagation(); toggleMaximize(); }}
          >
            {isMaximized ? "❐" : "□"}
          </button>
          <button 
            className="text-sm w-6 h-5 flex items-center justify-center bg-red-600 hover:bg-red-700 rounded-sm active:bg-red-800"
            onClick={(e) => { e.stopPropagation(); onClose?.(); }}
          >
            ×
          </button>
        </div>
      </div>

      {!isOneshotTheme && (
        <div className="classic-menu-bar">
          <button type="button">Game</button>
          <button type="button">Help</button>
        </div>
      )}

      {isMinimized && (
        <div className="fixed bottom-0 left-0 m-4 z-[10000]">
          <button 
            onClick={toggleMinimize}
            className="bg-[#c0c0c0] border-2 border-white border-r-gray-800 border-b-gray-800 px-4 py-2 font-bold text-sm shadow-lg flex items-center space-x-2 active:border-t-gray-800 active:border-l-gray-800 active:border-r-white active:border-b-white"
          >
            <div className="w-4 h-4 bg-blue-600"></div>
            <span>Minesweeper</span>
          </button>
        </div>
      )}
    </>
  );
};

export default ClassicTitleBar;