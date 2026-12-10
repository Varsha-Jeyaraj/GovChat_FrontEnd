import { LankaCivicPlugin } from "@/components/civic/PluginWidget";

export default function EmbedPage() {
  return (
    <div className="h-[100dvh] w-screen overflow-hidden">
      <LankaCivicPlugin embedded language="auto" />
    </div>
  );
}
