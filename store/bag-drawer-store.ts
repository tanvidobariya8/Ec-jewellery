import { create } from "zustand";

type BagDrawerState = {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Opens the side panel (e.g. right after "Add to bag"). */
  show: () => void;
};

/** The slide-in bag panel, opened from anywhere in the shop. */
export const useBagDrawer = create<BagDrawerState>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
  show: () => set({ open: true }),
}));
