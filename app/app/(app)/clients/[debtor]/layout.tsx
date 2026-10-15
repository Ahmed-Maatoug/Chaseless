// Page title only (Designer): the client's name.
export async function generateMetadata({ params }: { params: Promise<{ debtor: string }> }) {
  const { debtor } = await params; let name = debtor; try { name = decodeURIComponent(debtor); } catch {}
  return { title: `${name.slice(0, 80)} — Clients — Chaseless` };
}
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
