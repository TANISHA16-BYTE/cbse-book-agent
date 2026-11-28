import type { Metadata } from "next";
import Catalogue from "./catalogue";

export const metadata: Metadata = {
  title: "Study Materials | Book Agent",
  description: "Browse Book Agent Class 10 digital study resources.",
};

export default function StudyMaterialPage() {
  return <Catalogue />;
}
