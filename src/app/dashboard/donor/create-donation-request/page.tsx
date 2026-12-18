"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { useSession } from "@/lib/auth-client";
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

interface Division {
  division: string;
  divisionbn?: string;
}

interface District {
  district: string;
  districtbn?: string;
  upazilla: string[];
}

interface ApiResponse<T> {
  status?: {
    code: number;
    message: string;
  };
  data: T;
}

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
  const { data: session, isPending } = useSession();

  const user = session?.user;

  const [formData, setFormData] = useState(initialFormData);

  const [districts, setDistricts] = useState<District[]>([]);
  const [upazilas, setUpazilas] = useState<string[]>([]);

  const [loadingLocations, setLoadingLocations] = useState(true);
  const [loading, setLoading] = useState(false);

  // Fetch Bangladesh districts and upazilas
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setLoadingLocations(true);

        const divisionResponse = await fetch(
          "https://bdapis.com/api/v1.2/divisions"
        );

        if (!divisionResponse.ok) {
          throw new Error("Failed to load divisions");
        }

        const divisionResult: ApiResponse<Division[]> =
          await divisionResponse.json();

        if (!Array.isArray(divisionResult.data)) {
          throw new Error("Invalid division data");
        }

        const results = await Promise.all(
          divisionResult.data.map(async (division) => {
            const response = await fetch(
              `https://bdapis.com/api/v1.2/division/${encodeURIComponent(
                division.division.toLowerCase()
              )}`
            );

            if (!response.ok) {
              throw new Error(
                `Failed to load ${division.division}`
              );
            }

            const result: ApiResponse<District[]> =
              await response.json();

            if (!Array.isArray(result.data)) {
              throw new Error(
                `Invalid district data for ${division.division}`
              );
            }

            return result.data;
          })
        );

        const allDistricts = results.flat();

        if (allDistricts.length === 0) {
          throw new Error("No districts found");
        }

        setDistricts(allDistricts);

      } catch (error) {
        console.error("Location API error:", error);

        toast.error(
          "Could not load districts. Please refresh the page."
        );
      } finally {
        setLoadingLocations(false);
      }
    };

    fetchLocations();
  }, []);

  // Handle district selection
  const handleDistrictChange = (
    e: ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedDistrict = e.target.value;

    setFormData((prev) => ({
      ...prev,
      recipientDistrict: selectedDistrict,
      recipientUpazila: "",
    }));

    if (!selectedDistrict) {
      setUpazilas([]);
      return;
    }

    const selectedData = districts.find(
      (item) =>
        item.district.toLowerCase() ===
        selectedDistrict.toLowerCase()
    );

    const upazilaList = selectedData?.upazilla || [];

    setUpazilas(upazilaList);

    if (upazilaList.length === 0) {
      toast.error("No upazila found for this district.");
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

    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    if (!API_URL) {
      toast.error("API URL is missing. Check your .env.local file.");
      console.error("NEXT_PUBLIC_API_URL is not configured");
      return;
    }

    setLoading(true);

    const toastId = toast.loading(
      "Submitting your donation request..."
    );

    try {
      const response = await fetch(
        `${API_URL.replace(/\/$/, "")}/donation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            requesterName: user.name,
            requesterEmail: user.email,
            ...formData,
            status: "pending",
            createdAt: new Date().toISOString(),
          }),
        }
      );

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
                  value={formData.recipientDistrict}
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
                      a.district.localeCompare(b.district)
                    )
                    .map((district) => (
                      <option
                        key={district.district}
                        value={district.district}
                      >
                        {district.district}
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
                  value={formData.recipientUpazila}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  disabled={
                    !formData.recipientDistrict ||
                    upazilas.length === 0
                  }
                >
                  <option value="">
                    {!formData.recipientDistrict
                      ? "Select district first"
                      : "Select upazila"}
                  </option>

                  {upazilas
                    .slice()
                    .sort((a, b) => a.localeCompare(b))
                    .map((upazila) => (
                      <option key={upazila} value={upazila}>
                        {upazila}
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
            disabled={loading || !user || loadingLocations}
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