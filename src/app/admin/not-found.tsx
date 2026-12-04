import RootNotFound from "@/app/not-found";
import AdminRetry from "@/app/admin/AdminRetry";

export { metadata } from "@/app/not-found";

// Everyone who is not the site owner sees the normal 404 page here.
export default function AdminNotFound() {
  return (
    <>
      <RootNotFound />
      <AdminRetry />
    </>
  );
}
