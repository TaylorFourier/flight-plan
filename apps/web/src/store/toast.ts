import { create } from "zustand";

type Toast = { id: number; text: string; tone: "info" | "stamp" | "error" };

type ToastStore = {
  items: Toast[];
  push: (text: string, tone?: Toast["tone"]) => void;
  dismiss: (id: number) => void;
};

let nextId = 1;

export const useToasts = create<ToastStore>((set, get) => ({
  items: [],
  push: (text, tone = "info") => {
    const id = nextId++;
    set({ items: [...get().items.slice(-2), { id, text, tone }] });
    setTimeout(() => get().dismiss(id), tone === "error" ? 4200 : 2600);
  },
  dismiss: (id) => set({ items: get().items.filter((t) => t.id !== id) }),
}));

export const toast = (text: string, tone?: Toast["tone"]) => useToasts.getState().push(text, tone);
