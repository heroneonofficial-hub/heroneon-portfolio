import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SkinGallery from "@/components/SkinGallery";

export const metadata = {
  title: "Minecraft Skins — HERONEON_YT",
  description: "Explore and download Minecraft skins from the Heroneon collection."
};

export default function SkinsPage() {
  return <><Navbar /><SkinGallery /><Footer /></>;
}
