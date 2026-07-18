"use client";

import { useEffect } from "react";

export interface EditorSyncData {
  title: string;
  subtitle: string;
  author: string;
  institution: string;
  style: string;
  color: string;
  font: string;
  align: string;
  yPos: number;
  fontSize: number;
  fontColor: string;
}

interface EditorSyncProps {
  cardId: number;
  title: string;
  subtitle: string;
  author: string;
  institution: string;
  onSync: (data: EditorSyncData) => void;
}

const CARD_SYNC_DATA: Record<number, Omit<EditorSyncData, "title" | "subtitle" | "author" | "institution">> = {
  0: {
    style: "magazine",
    color: "dark",
    font: "magazine",
    align: "left",
    yPos: 35,
    fontSize: 32,
    fontColor: "#ffffff",
  },
  1: {
    style: "minimal",
    color: "dark",
    font: "minimal",
    align: "left",
    yPos: 65,
    fontSize: 24,
    fontColor: "#38bdf8",
  },
  2: {
    style: "neon",
    color: "orange",
    font: "bold",
    align: "center",
    yPos: 40,
    fontSize: 36,
    fontColor: "#f97316",
  },
  3: {
    style: "glass",
    color: "purple",
    font: "modern",
    align: "center",
    yPos: 45,
    fontSize: 28,
    fontColor: "#ffffff",
  },
};

export default function EditorSync({ cardId, title, subtitle, author, institution, onSync }: EditorSyncProps) {
  useEffect(() => {
    const base = CARD_SYNC_DATA[cardId];
    if (base) {
      onSync({
        title,
        subtitle,
        author,
        institution,
        ...base,
      });
    }
  }, [cardId, title, subtitle, author, institution, onSync]);

  return null;
}
