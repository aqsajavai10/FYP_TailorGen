import React from 'react';
import { useSnapshot } from 'valtio';

import state from '../store';

const Tab = ({ tab, isFilterTab, isActiveTab, handleClick }) => {
  const snap = useSnapshot(state);

  const activeStyles = isFilterTab && isActiveTab ? { backgroundColor: snap.color, opacity: 0.5 } : { backgroundColor: 'transparent', opacity: 1 };

  return (
    <div
      key={tab.name}
      className={`tab-btn ${isFilterTab ? 'rounded-full glassmorphism' : 'rounded-4'} group relative`}
      onClick={handleClick}
      style={activeStyles}
      title={tab.label}
    >
      <img
        src={tab.icon}
        alt={tab.name}
        className={`${isFilterTab ? 'w-2/3 h-2/3' : 'w-11/12 h-11/12'} object-contain`}
      />
      {tab.label && !isFilterTab && (
        <div className="absolute left-full ml-2 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white px-3 py-1 rounded whitespace-nowrap text-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
          {tab.label}
        </div>
      )}
    </div>
  );
};

export default Tab;
