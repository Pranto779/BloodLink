"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import type { District, Upazila } from "@/lib/bd-locations";
import { toast } from "sonner";
import { createDonation } from "@/services/donations.service";
import { getDistricts, getUpazilas } from "@/services/locations.service";

import {
  Droplet,
  MapPin,
  Calendar,
  Clock,
  Hospital,
  User,
  Mail,
  Send,
  Loader2,
  MessageSquare,
} from "lucide-react";

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const initialFormData = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

export default function CreateDonationRequestPage() {
  const router = useRouter();

  const { data: session, isPending } = useSession();

  const user = session?.user;

  const [formData, setFormData] = useState(initialFormData);

  const [districts, setDistricts] = useState<District[]>([]);
  const [upazilas, setUpazilas] = useState<Upazila[]>([]);

  const [loadingLocations, setLoadingLocations] = useState(true);
  const [loadingUpazilas, setLoadingUpazilas] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch all Bangladesh districts
  useEffect(() => {
    let isMounted = true;

    const fetchDistricts = async () => {
      try {
        setLoadingLocations(true);

        const response = await getDistricts();

        if (!response.ok) {
          throw new Error("Failed to load districts");
        }

        const result: { districts?: District[] } =
          await response.json();

        if (!Array.isArray(result.districts)) {
          throw new Error("Invalid district data");
        }

        if (isMounted) {
          setDistricts(result.districts);
        }
      } catch (error) {
        console.error("District API Error:", error);

        if (isMounted) {
          toast.error(
            "Could not load districts. Please refresh the page."
          );
        }
      } finally {
        if (isMounted) {
          setLoadingLocations(false);
        }
      }
    };

    fetchDistricts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle district selection and fetch upazilas
  const handleDistrictChange = async (
    e: ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedId = e.target.value;

    const selectedDistrict = districts.find(
      (district) => district.id === selectedId
    );

    setFormData((prev) => ({
      ...prev,
      recipientDistrict: selectedDistrict?.name || "",
      recipientUpazila: "",
    }));

    setUpazilas([]);

    if (!selectedId) return;

    try {
      setLoadingUpazilas(true);

      const response = await getUpazilas(selectedId);

      if (!response.ok) {
        throw new Error("Failed to load upazilas");
      }

      const result: { upazilas?: Upazila[] } =
        await response.json();

      if (!Array.isArray(result.upazilas)) {
        throw new Error("Invalid upazila data");
      }

      setUpazilas(result.upazilas);

      if (result.upazilas.length === 0) {
        toast.error("No upazila found for this district.");
      }
    } catch (error) {
      console.error("Upazila API Error:", error);

      toast.error("Could not load upazilas. Please try again.");
    } finally {
      setLoadingUpazilas(false);
    }
  };

  // Handle input changes
  const handleChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit donation request
  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login first!");
      return;
    }

    if (loading) return;

    setLoading(true);

    const toastId = toast.loading(
      "Submitting your donation request..."
    );

    try {
      const response = await createDonation({
        ...formData,
        requesterName: user.name || "",
        requesterEmail: user.email || "",
        status: "pending",
        createdAt: new Date(),
      });

      const responseText = await response.text();

      let result: {
        message?: string;
        error?: string;
        success?: boolean;
      } = {};

      try {
        result = responseText
          ? JSON.parse(responseText)
          : {};
      } catch {
        result = {
          message: responseText,
        };
      }

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            `Server error: ${response.status}`
        );
      }

      toast.success(
        "Donation request submitted successfully!",
        { id: toastId }
      );

      setFormData(initialFormData);
      setUpazilas([]);

      router.push("/dashboard/donor/my-donation-requests");
    } catch (error) {
      console.error("Donation submission error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
        { id: toastId }
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-input bg-white px-3.5 py-3 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-zinc-400 hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-70 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900";

  const labelClass =
    "mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200";

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#DC2626]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">
          Please login to create a donation request.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full py-2 sm:py-4">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
            <Droplet className="h-7 w-7 fill-current" />
          </div>

          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            Donor Request
          </p>

          <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-3xl dark:text-white">
            Create Donation Request
          </h1>

          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Fill out the form below to request a blood donor.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-3xl border border-border/90 bg-card p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_24px_55px_-42px_rgba(127,29,29,0.4)] sm:p-8"
        >

          {/* Requester Information */}
          <section>
            <h2 className="mb-5 flex items-center gap-2.5 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <User className="h-4 w-4" />
              </span>
              Requester Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Requester Name
                </label>

                <input
                  type="text"
                  value={user.name || ""}
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-muted/60`}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Requester Email
                </label>

                <div className="relative">
                  <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    type="email"
                    value={user.email || ""}
                    readOnly
                    className={`${inputClass} cursor-not-allowed bg-muted/60 pl-10`}
                  />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-border/80" />

          {/* Recipient Information */}
          <section>
            <h2 className="mb-5 flex items-center gap-2.5 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <Droplet className="h-4 w-4" />
              </span>
              Recipient Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className={labelClass}>
                  Recipient Name *
                </label>

                <input
                  type="text"
                  name="recipientName"
                  value={formData.recipientName}
                  onChange={handleChange}
                  placeholder="Enter recipient name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Blood Group *
                </label>

                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select blood group</option>

                  {bloodGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div>
                <label className={labelClass}>
                  Recipient District *
                </label>

                <select
                  name="recipientDistrict"
                  value={
                    districts.find(
                      (district) =>
                        district.name ===
                        formData.recipientDistrict
                    )?.id || ""
                  }
                  onChange={handleDistrictChange}
                  className={inputClass}
                  required
                  disabled={loadingLocations}
                >
                  <option value="">
                    {loadingLocations
                      ? "Loading districts..."
                      : "Select district"}
                  </option>

                  {districts
                    .slice()
                    .sort((a, b) =>
                      a.name.localeCompare(b.name)
                    )
                    .map((district) => (
                      <option
                        key={district.id}
                        value={district.id}
                      >
                        {district.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Upazila */}
              <div>
                <label className={labelClass}>
                  Recipient Upazila *
                </label>

                <select
                  name="recipientUpazila"
                  value={
                    upazilas.find(
                      (upazila) =>
                        upazila.name ===
                        formData.recipientUpazila
                    )?.id || ""
                  }
                  onChange={(e) => {
                    const selected = upazilas.find(
                      (item) =>
                        item.id === e.target.value
                    );

                    setFormData((prev) => ({
                      ...prev,
                      recipientUpazila:
                        selected?.name || "",
                    }));
                  }}
                  className={inputClass}
                  required
                  disabled={
                    !formData.recipientDistrict ||
                    loadingUpazilas ||
                    upazilas.length === 0
                  }
                >
                  <option value="">
                    {!formData.recipientDistrict
                      ? "Select district first"
                      : loadingUpazilas
                        ? "Loading upazilas..."
                        : "Select upazila"}
                  </option>

                  {upazilas
                    .slice()
                    .sort((a, b) =>
                      a.name.localeCompare(b.name)
                    )
                    .map((upazila) => (
                      <option
                        key={upazila.id}
                        value={upazila.id}
                      >
                        {upazila.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </section>

          <hr className="border-border/80" />

          {/* Donation Location */}
          <section>
            <h2 className="mb-5 flex items-center gap-2.5 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <MapPin className="h-4 w-4" />
              </span>
              Donation Location
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Hospital Name *
                </label>

                <div className="relative">
                  <Hospital className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    type="text"
                    name="hospitalName"
                    value={formData.hospitalName}
                    onChange={handleChange}
                    placeholder="Enter hospital name"
                    className={`${inputClass} pl-10`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Full Address *
                </label>

                <input
                  type="text"
                  name="fullAddress"
                  value={formData.fullAddress}
                  onChange={handleChange}
                  placeholder="Enter full address"
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </section>

          <hr className="border-border/80" />

          {/* Donation Schedule */}
          <section>
            <h2 className="mb-5 flex items-center gap-2.5 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <Calendar className="h-4 w-4" />
              </span>
              Donation Schedule
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Donation Date *
                </label>

                <input
                  type="date"
                  name="donationDate"
                  value={formData.donationDate}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Donation Time *
                </label>

                <div className="relative">
                  <Clock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    type="time"
                    name="donationTime"
                    value={formData.donationTime}
                    onChange={handleChange}
                    className={`${inputClass} pl-10`}
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-border/80" />

          {/* Request Message */}
          <section>
            <label className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
              <MessageSquare className="h-4 w-4 text-[#DC2626]" />
              Request Message *
            </label>

            <textarea
              name="requestMessage"
              value={formData.requestMessage}
              onChange={handleChange}
              rows={4}
              placeholder="Explain why blood is needed..."
              className={`${inputClass} resize-none`}
              required
            />
          </section>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={
              loading ||
              !user ||
              loadingLocations ||
              loadingUpazilas
            }
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-6 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                Submit Donation Request
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}