import type { Metadata } from "next";
import SignatureShaderHero from "./shader-hero";

export const metadata: Metadata = {
  title: "Signature Shader Hero | Chiranjeevi Peddikotla",
  description:
    "An interactive fullscreen WebGL aurora shader experiment by Chiranjeevi Peddikotla.",
};

export default function SignatureHeroPage() {
  return <SignatureShaderHero />;
}