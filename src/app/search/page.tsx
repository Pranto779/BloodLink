import type { Metadata } from "next";

import SearchDonorsClient from "./search-client";

export const metadata: Metadata = {
  title: "Search Donors | BloodLink",
  description:
    "Find active blood donors near you by blood group, district, and upazila.",
};

export default function SearchDonorsPage() {
  return <SearchDonorsClient />;
}
