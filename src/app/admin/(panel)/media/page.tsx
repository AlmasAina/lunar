import { PageHeader } from "@/components/admin/AdminShell";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export default function MediaPage() {
  return (<><PageHeader title="Media library" description="All uploaded images and videos. Files are validated by content type and stored in S3 in production." /><MediaLibrary /></>);
}
