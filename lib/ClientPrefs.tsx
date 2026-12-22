import { createContext, useContext, useState, ReactNode } from 'react';

export const ALL_STYLE_TAGS = [
  'Braids', 'Locs', 'Natural Styles', 'Protective Styles',
  'Relaxed', 'Color / Highlights', 'Weave / Extensions',
  'Silk Press', 'TWA', 'Sisterlocks', 'Faux Locs', 'Twist Out',
  'Cuts & Trims', 'Scalp Treatments',
];

type Ctx = {
  wantedStyles: string[];
  setWantedStyles: (styles: string[]) => void;
};

const ClientPrefsContext = createContext<Ctx>({
  wantedStyles: [],
  setWantedStyles: () => {},
});

export function ClientPrefsProvider({ children }: { children: ReactNode }) {
  const [wantedStyles, setWantedStyles] = useState<string[]>([]);
  return (
    <ClientPrefsContext.Provider value={{ wantedStyles, setWantedStyles }}>
      {children}
    </ClientPrefsContext.Provider>
  );
}

export const useClientPrefs = () => useContext(ClientPrefsContext);