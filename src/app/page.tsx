import Dashboard from "./dashboard";
import { getShipments } from "@/lib/data";

export const instant = false;

export default async function Home() {
  const shipments = await getShipments();
  return <Dashboard shipments={shipments} />;
}
