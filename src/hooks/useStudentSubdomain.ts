import { useSyncExternalStore } from "react";
import { getStudentPortalUrl, isStudentSubdomain } from "@/lib/subdomain";

const noopSubscribe = () => () => {};

export function useStudentSubdomain(searchStr?: string): {
  isStudentSub: boolean;
  studentPortalUrl: string;
} {
  const isStudentSub = useSyncExternalStore(
    noopSubscribe,
    () => isStudentSubdomain(undefined, searchStr),
    () => false,
  );
  const studentPortalUrl = useSyncExternalStore(noopSubscribe, getStudentPortalUrl, () => "");
  return { isStudentSub, studentPortalUrl };
}
