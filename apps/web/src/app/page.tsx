import { AuthPanel } from "../components/AuthPanel";
import { AccessLayout } from "../components/AccessLayout";

export default function Home() {
  return (
    <AccessLayout>
      <AuthPanel />
    </AccessLayout>
  );
}
