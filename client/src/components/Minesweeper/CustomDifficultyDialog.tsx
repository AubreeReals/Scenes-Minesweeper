import React, { useState, useEffect } from "react";
import { Difficulty } from "../../lib/stores/useMinesweeper";

interface CustomDifficultyDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customDifficulty: Difficulty) => void;
}

const CustomDifficultyDialog: React.FC<CustomDifficultyDialogProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [rows, setRows] = useState<number>(10);
  const [cols, setCols] = useState<number>(10);
  const [mines, setMines] = useState<number>(15);
  const [error, setError] = useState<string | null>(null);

  // Reset form when opening the dialog
  useEffect(() => {
    if (isOpen) {
      setRows(10);
      setCols(10);
      setMines(15);
      setError(null);
    }
  }, [isOpen]);

  // Calculate maximum possible mines based on dimensions
  const maxMines = rows * cols - 9; // Save 9 cells for safe area (3x3)

  // Validate form and handle save
  const handleSave = () => {
    // Validate inputs - minimal validation for essential game function
    if (rows < 1) {
      setError("Rows must be at least 1");
      return;
    }
    if (cols < 1) {
      setError("Columns must be at least 1");
      return;
    }
    if (mines < 1) {
      setError("Mines must be at least 1");
      return;
    }
    if (mines >= rows * cols) {
      setError("Must have at least one non-mine cell");
      return;
    }

    // Create custom difficulty
    const customDifficulty: Difficulty = {
      name: "Custom",
      rows,
      cols,
      mines,
    };

    // Save and close
    onSave(customDifficulty);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
      <div className="bg-white rounded-lg p-6 shadow-xl z-10 max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">Custom Difficulty</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rows:
            </label>
            <input
              type="number"
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={rows}
              onChange={(e) => setRows(parseInt(e.target.value) || 0)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Columns:
            </label>
            <input
              type="number"
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={cols}
              onChange={(e) => setCols(parseInt(e.target.value) || 0)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mines:
            </label>
            <input
              type="number"
              min="1"
              max={maxMines}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={mines}
              onChange={(e) => setMines(parseInt(e.target.value) || 0)}
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum: {maxMines} mines for this board size
            </p>
          </div>
          
          {error && (
            <div className="text-red-600 text-sm py-2">{error}</div>
          )}
        </div>
        
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomDifficultyDialog;