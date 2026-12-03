import { PageHeader } from "@/components/page";
import { LinkButton } from "@/components/ui/button";

export default function NoAccess() {
  return (
    <>
      <PageHeader title="Access nahi hai" description="Is module ka access aapki designation par nahi hai. Admin se baat kijiye." />
      <LinkButton href="/today">Today par jaiye</LinkButton>
    </>
  );
}
