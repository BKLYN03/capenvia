import { PageLoader } from "@/components/public/page-loader";

export default function Loading() {
  return (
    <div className="-m-6 lg:-m-10">
      <PageLoader label="Chargement de l’espace d’administration..." />
    </div>
  );
}
