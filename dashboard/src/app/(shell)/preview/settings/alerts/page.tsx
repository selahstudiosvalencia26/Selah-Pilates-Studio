import { pushReady, publicKey } from "@/kit/push";
import AlertsCard from "@/shell/alerts/AlertsCard";

export const dynamic = "force-dynamic";

export default function AlertsPage() {
  if (!pushReady()) {
    return (
      <section className="card grid gap-1 p-5">
        <h2 className="text-sm font-semibold">Phone alerts are not set up yet</h2>
        <p className="text-[13px] text-text-soft">Ask your builder to switch them on. It takes a few minutes.</p>
      </section>
    );
  }
  return <AlertsCard publicKey={publicKey()} />;
}
