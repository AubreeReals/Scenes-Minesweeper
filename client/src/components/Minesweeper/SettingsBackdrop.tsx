import React from "react";
import { useSettings } from "../../lib/stores/useSettings";

const SettingsBackdrop: React.FC = () => {
  const { settingsOpen, closeSettings } = useSettings();

  if (!settingsOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-10 bg-black bg-opacity-30 transition-opacity"
      onClick={closeSettings}
      aria-hidden="true"
    />
  );
};

export default SettingsBackdrop;