import { createRoot } from "react-dom/client";
import { NeuralMark } from "@/components/brand/neural-motion/neural-mark";

for (const [id, root] of [document.querySelector(".logoMark"), document.querySelector("#symbol")].entries()) {
  if (root) createRoot(root).render(<NeuralMark playing command={{ id, time: id === 0 ? 1.32 : 0 }} label="Nuro" />);
}
