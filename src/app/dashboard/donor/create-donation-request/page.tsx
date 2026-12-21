"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import type { District, Upazila } from "@/lib/bd-locations";
import { toast } from "sonner";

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

        const response = await fetch("/api/locations/districts", {
          cache: "no-store",
        });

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

      const response = await fetch(
        `/api/locations/upazilas?districtId=${encodeURIComponent(selectedId)}`,
        {
          cache: "no-store",
        }
      );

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

    const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/donation`;

    setLoading(true);

    const toastId = toast.loading(
      "Submitting your donation request..."
    );

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          requesterName: user.name || "",
          requesterEmail: user.email || "",
          status: "pending",
          createdAt: new Date(),
        }),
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
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-600">
          Please login to create a donation request.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100">
            <Droplet className="h-9 w-9 fill-red-600 text-red-600" />
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Create Donation Request
          </h1>

          <p className="mt-2 text-gray-500">
            Fill out the form below to request a blood donor.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
        >

          {/* Requester Information */}
          <section>
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-800">
              <User className="h-5 w-5 text-red-600" />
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
                  className={`${inputClass} cursor-not-allowed bg-gray-100`}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Requester Email
                </label>

                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />

                  <input
                    type="email"
                    value={user.email || ""}
                    readOnly
                    className={`${inputClass} cursor-not-allowed bg-gray-100 pl-10`}
                  />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-gray-100" />

          {/* Recipient Information */}
          <section>
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-800">
              <Droplet className="h-5 w-5 text-red-600" />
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

          <hr className="border-gray-100" />

          {/* Donation Location */}
          <section>
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-800">
              <MapPin className="h-5 w-5 text-red-600" />
              Donation Location
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Hospital Name *
                </label>

                <div className="relative">
                  <Hospital className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />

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

          <hr className="border-gray-100" />

          {/* Donation Schedule */}
          <section>
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-800">
              <Calendar className="h-5 w-5 text-red-600" />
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
                  <Clock className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />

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

          <hr className="border-gray-100" />

          {/* Request Message */}
          <section>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <MessageSquare className="h-4 w-4 text-red-600" />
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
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