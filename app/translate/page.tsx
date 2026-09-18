import type { Metadata } from "next";
import LinguaBridge from "@/components/translate/LinguaBridge";

export const metadata: Metadata = {
  title: "LinguaBridge — Translation Bridge | TechSprint",
  description:
    "Translate community content across every language TechSprint speaks. LinguaBridge bridges English, Hindi and Kannada with a built-in community phrasebook.",
};

/** Static shell — all translation state lives in the client component. */
export default function TranslatePage() {
  return <LinguaBridge />;
}