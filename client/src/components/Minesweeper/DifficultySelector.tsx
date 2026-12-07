import React, { useState } from "react";
import { useMinesweeper, Difficulty } from "../../lib/stores/useMinesweeper";
import CustomDifficultyDialog from "./CustomDifficultyDialog";

const DifficultySelector: React.FC = () => {
  const { difficulties, difficulty, setDifficulty, addCustomDifficulty } = useMinesweeper();
  const [isCustomDialogOpen, setIsCustomDialogOpen] = useState(false);

  // Deduplicate by name — persisted state might carry old duplicates from
  // before the single-Custom fix was applied.
  const uniqueDifficulties = difficulties.filter(
    (d, i, arr) => arr.findIndex(x => x.name === d.name) === i
  );

  // Separate the standard preset difficulties from any saved Custom entry.
  const presetDifficulties = uniqueDifficulties.filter(d => d.name !== "Custom");
  const savedCustom = uniqueDifficulties.find(d => d.name === "Custom");

  const handleDifficultyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "__custom_new__") {
      // "Custom…" option → open dialog to configure dimensions
      setIsCustomDialogOpen(true);
    } else {
      setDifficulty(val);
    }
  };

  const handleSaveCustomDifficulty = (customDifficulty: Difficulty) => {
    // addCustomDifficulty already de-dupes; then immediately start playing it.
    addCustomDifficulty(customDifficulty);
    setDifficulty("Custom");
  };

  const currentValue =
    difficulty.name === "Custom" ? "Custom" : difficulty.name;

  return (
    <>
      <div className="flex items-center space-x-2">
        <label htmlFor="difficulty" className="text-sm font-medium">
          Difficulty:
        </label>
        <select
          id="difficulty"
          className="bg-white border border-gray-300 text-gray-900 text-sm rounded-md p-1 focus:ring-blue-500 focus:border-blue-500"
          value={currentValue}
          onChange={handleDifficultyChange}
        >
          {/* Standard presets */}
          {presetDifficulties.map((diff) => (
            <option key={diff.name} value={diff.name}>
              {diff.name} ({diff.rows}x{diff.cols}, {diff.mines} mines)
            </option>
          ))}

          {/* Saved custom — only shown once, after the presets */}
          {savedCustom && (
            <option key="Custom" value="Custom">
              Custom ({savedCustom.rows}x{savedCustom.cols}, {savedCustom.mines} mines)
            </option>
          )}

          {/* Always-present "Custom…" to open the config dialog */}
          <option value="__custom_new__">Custom…</option>
        </select>
      </div>

      <CustomDifficultyDialog
        isOpen={isCustomDialogOpen}
        onClose={() => setIsCustomDialogOpen(false)}
        onSave={handleSaveCustomDifficulty}
      />
    </>
  );
};

export default DifficultySelector;
