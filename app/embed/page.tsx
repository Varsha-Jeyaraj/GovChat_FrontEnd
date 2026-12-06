import { LankaCivicPlugin } from "@/components/civic/PluginWidget";

export default function EmbedPage() {
  return (
    <div className="h-screen w-screen overflow-hidden">
      <LankaCivicPlugin embedded language="auto" />
    </div>
  );
}
