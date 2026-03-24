import React from 'react';
import { useLocation } from 'react-router-dom';

export default function GenericPage() {
  const location = useLocation();
  
  // Convert path to a readable title (e.g., "/about-us" -> "About Us")
  const title = location.pathname
    .replace('/', '')
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || 'Home';

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <h1 className="text-4xl font-bold text-white mb-4">{title}</h1>
      <p className="text-gray-400 max-w-lg">
        This is a placeholder page for the {title} section. In a complete application, 
        this would contain the full content for this specific route.
      </p>
    </div>
  );
}
