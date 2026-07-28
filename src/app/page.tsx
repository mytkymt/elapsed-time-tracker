import TrackerApp from "@/components/TrackerApp";
import { LocaleProvider } from "@/components/LocaleProvider";

export default function Home() {
  return (
    <LocaleProvider>
      <TrackerApp />
    </LocaleProvider>
  );
}
